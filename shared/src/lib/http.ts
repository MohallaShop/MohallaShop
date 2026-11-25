import { supabase } from './supabase';

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
export const SITE_TOKEN_KEY = 'MohallShop.site_token';
export const SELLER_TOKEN_KEY = 'MohallShop.seller_token';
const REQUEST_TIMEOUT_MS = 20000;

const responses = new Map<string, { response: Response; at: number }>();
const pending = new Map<string, Promise<Response>>();
const controllers = new Set<AbortController>();
const rejectedCredentials = new Set<string>();
let authOwner: string | null = null;
let catalogVersion = 0;
let generation = 0;
export function clearApiCache() {
  generation++;
  controllers.forEach(controller => controller.abort());
  controllers.clear();
  responses.clear();
  pending.clear();
}
supabase.auth.onAuthStateChange((event, session) => {
  const owner = session?.user.id || null;
  if (event === 'SIGNED_OUT' || owner !== authOwner) clearApiCache();
  authOwner = owner;
});

export async function apiFetch(input: RequestInfo | URL, options: RequestInit = {}): Promise<Response> {
  const raw = input instanceof Request ? input.url : String(input);
  const url = new URL(raw, window.location.origin);
  const configured = new URL(API_BASE, window.location.origin);
  const sameOriginApi = url.origin === window.location.origin && /^\/api(\/|$)/.test(url.pathname);
  const configuredApi = url.origin === configured.origin && (url.pathname === configured.pathname || url.pathname.startsWith(configured.pathname + '/'));
  if (!sameOriginApi && !configuredApi) return window.fetch(input, options);
  const headers = new Headers(input instanceof Request ? input.headers : undefined);
  new Headers(options.headers).forEach((value, key) => headers.set(key, value));
  const siteToken = sessionStorage.getItem(SITE_TOKEN_KEY);
  const sellerToken = sessionStorage.getItem(SELLER_TOKEN_KEY);
  if (siteToken) headers.set('X-Site-Token', siteToken);
  if (sellerToken) headers.set('X-Seller-Token', sellerToken);
  const { data } = await supabase.auth.getSession();
  const path = sameOriginApi ? url.pathname.slice(4) : url.pathname.slice(configured.pathname.length);
  const catalog = /^\/(shops|products|categories|banners|discovery\/sections)(\/|$)/.test(path);
  const privateCustomer = /^\/(tracking|orders|addresses|wallet)(\/|$)/.test(path);
  const claimedUser = headers.get('X-User-Id') || url.searchParams.get('userId');
  if ((privateCustomer || claimedUser) && (!data.session || data.session.expires_at! * 1000 <= Date.now() || (claimedUser && claimedUser !== data.session.user.id))) {
    return Response.json({ error: 'Please sign in to continue.' }, { status: 401 });
  }
  if (!headers.has('Authorization')) {
    if (data.session?.access_token) headers.set('Authorization', `Bearer ${data.session.access_token}`);
  }
  if (catalog) headers.delete('Authorization');
  const credential = path.startsWith('/seller/') ? sellerToken : headers.get('Authorization');
  if (credential && rejectedCredentials.has(credential)) return Response.json({ error: 'Session expired. Please sign in again.' }, { status: 401 });
  const target = sameOriginApi ? API_BASE + url.pathname.slice(4) + url.search : url.href;
  const method = (options.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
  // Only public catalog responses survive tab changes; private responses are never retained.
  const key = `${generation}:${target}:${headers.get('Authorization') || ''}:${headers.get('X-Session-Id') || ''}:${sellerToken || ''}:${siteToken || ''}`;
  const requestGeneration = generation;
  const requestCatalogVersion = catalogVersion;
  const run = async () => {
    const controller = new AbortController();
    controllers.add(controller);
    let response: Response;
    try {
      response = await window.fetch(input instanceof Request ? new Request(target, input) : target, {
        ...options, headers, signal: AbortSignal.any([controller.signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS), ...(method !== 'GET' && options.signal ? [options.signal] : [])]),
      });
      if (generation !== requestGeneration) throw new DOMException('Session changed', 'AbortError');
    } catch (error) {
      if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'ApiTimeoutError' || /timed out/i.test(error.message))) {
        const timeout = new Error('Request took too long.');
        timeout.name = 'ApiTimeoutError';
        throw timeout;
      }
      throw error;
    } finally { controllers.delete(controller); }
    if (response.ok && method !== 'GET') { catalogVersion++; responses.clear(); }
    if (response.ok && method === 'GET' && catalog && generation === requestGeneration && catalogVersion === requestCatalogVersion) {
      const refreshing = responses.has(key);
      if (responses.size >= 100) responses.delete(responses.keys().next().value!);
      responses.set(key, { response: response.clone(), at: Date.now() });
      if (refreshing) window.dispatchEvent(new CustomEvent('MohallShop:catalog_updated', { detail: path }));
    }
    return response;
  };
  const load = () => {
    const existing = pending.get(key);
    if (existing) return existing.then(response => response.clone());
    const promise = run();
    pending.set(key, promise);
    void promise.finally(() => { if (pending.get(key) === promise) pending.delete(key); }).catch(() => {});
    return promise.then(response => response.clone());
  };
  const cached = method === 'GET' && catalog ? responses.get(key) : undefined;
  let response: Response;
  if (cached && Date.now() - cached.at < 300000) {
    if (Date.now() - cached.at > 30000) void load().catch(() => {});
    response = cached.response.clone();
  } else {
    // A caller's AbortSignal must not cancel another component's request.
    const request = method === 'GET' ? load() : run();
    const signal = options.signal;
    response = signal ? await new Promise<Response>((resolve, reject) => {
      const abort = () => reject(signal.reason || new DOMException('Request cancelled', 'AbortError'));
      if (signal.aborted) { abort(); return; }
      signal.addEventListener('abort', abort, { once: true });
      void request.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort)).catch(() => {});
    }) : await request;
  }
  if (response.status === 401) {
    const error = await response.clone().json().catch(() => null);
    if (error?.code === 'SITE_ACCESS_REQUIRED') window.dispatchEvent(new Event('MohallShop:site_locked'));
    else if (credential) {
      if (rejectedCredentials.size >= 20) rejectedCredentials.clear();
      rejectedCredentials.add(credential);
      window.dispatchEvent(new CustomEvent('MohallShop:session_expired', { detail: path }));
    }
  }
  return response;
}
