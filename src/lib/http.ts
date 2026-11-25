import { supabase } from './supabase';

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
export const SITE_TOKEN_KEY = 'MohallShop.site_token';
export const SELLER_TOKEN_KEY = 'MohallShop.seller_token';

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
  if (!headers.has('Authorization')) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) headers.set('Authorization', `Bearer ${data.session.access_token}`);
  }
  const target = sameOriginApi ? API_BASE + url.pathname.slice(4) + url.search : url.href;
  const response = await window.fetch(input instanceof Request ? new Request(target, input) : target, { ...options, headers });
  if (response.status === 401) {
    const error = await response.clone().json().catch(() => null);
    if (error?.code === 'SITE_ACCESS_REQUIRED') window.dispatchEvent(new Event('MohallShop:site_locked'));
  }
  return response;
}
