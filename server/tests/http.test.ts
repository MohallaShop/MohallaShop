import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';

test('transport deduplicates, isolates identities, cancels consumers and never retries revoked credentials', async () => {
  let session: any = null;
  let authChanged: any;
  const browser: any = new EventTarget();
  browser.location = { origin: 'http://runtime.test' };
  let calls = 0;
  let status = 200;
  let finish: (() => void) | null = null;
  browser.fetch = async (_url: string, options: RequestInit) => {
    calls++;
    await new Promise<void>((resolve, reject) => {
      finish = resolve;
      options.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
    });
    return Response.json({ version: calls }, { status });
  };
  const globals = globalThis as any;
  globals.window = browser;
  globals.sessionStorage = { getItem: () => null };
  globals.__runtimeSupabase = { auth: {
    getSession: async () => ({ data: { session } }),
    onAuthStateChange: (callback: any) => { authChanged = callback; },
  } };
  const source = readFileSync(new URL('../../shared/src/lib/http.ts', import.meta.url), 'utf8')
    .replace("import { supabase } from './supabase';", 'const supabase = globalThis.__runtimeSupabase;')
    .replace('import.meta.env.VITE_API_BASE_URL', 'undefined');
  const javascript = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  const http = await import('data:text/javascript;base64,' + Buffer.from(javascript).toString('base64'));
  const settle = async () => { await new Promise(resolve => setImmediate(resolve)); assert.ok(finish); finish!(); finish = null; };

  assert.equal((await http.apiFetch('/api/tracking/100042')).status, 401);
  assert.equal(calls, 0, 'logged-out private requests never reach the network');
  const first = http.apiFetch('/api/shops');
  const second = http.apiFetch('/api/shops');
  await settle();
  assert.equal(calls, 1);
  assert.deepEqual(await (await first).json(), await (await second).json());
  await http.apiFetch('/api/shops');
  assert.equal(calls, 1, 'warm catalogue uses cache');

  const mutation = http.apiFetch('/api/cart', { method: 'POST' });
  await settle(); await mutation;
  const refreshed = http.apiFetch('/api/shops');
  await settle(); await refreshed;
  assert.equal(calls, 3, 'writes invalidate public catalogue');

  http.clearApiCache();
  const controller = new AbortController();
  const cancelled = http.apiFetch('/api/cart?sessionId=guest', { signal: controller.signal });
  const survivor = http.apiFetch('/api/cart?sessionId=guest');
  await new Promise(resolve => setImmediate(resolve));
  controller.abort();
  await assert.rejects(cancelled, { name: 'AbortError' });
  await settle(); assert.equal((await survivor).status, 200);
  assert.equal(calls, 4, 'one consumer cancelling does not cancel another');

  const a = http.apiFetch('/api/cart', { headers: { 'X-Session-Id': 'guest-a' } });
  await new Promise(resolve => setImmediate(resolve)); const finishA = finish!;
  const b = http.apiFetch('/api/cart', { headers: { 'X-Session-Id': 'guest-b' } });
  await new Promise(resolve => setImmediate(resolve)); finishA(); finish!(); await Promise.all([a,b]);
  assert.equal(calls, 6, 'guest identities do not share responses');

  status = 503;
  const failed = http.apiFetch('/api/products'); await settle(); assert.equal((await failed).status, 503);
  const retried = http.apiFetch('/api/products'); await settle(); await retried;
  assert.equal(calls, 8, 'failures are never cached as success');
  session = { user: { id: 'customer-a' }, access_token: 'valid-test-token', expires_at: Date.now()/1000 + 3600 };
  authChanged('SIGNED_IN',session);
  assert.equal((await http.apiFetch('/api/orders?userId=customer-b')).status,401);
  assert.equal(calls,8,'mismatched users never reach the server');
  status=401;
  const revoked = http.apiFetch('/api/orders'); await settle(); await revoked;
  await http.apiFetch('/api/orders');
  assert.equal(calls,9,'a revoked token cannot produce a retry loop');

  status=200;
  const pending = http.apiFetch('/api/shops');
  await new Promise(resolve=>setImmediate(resolve));
  authChanged('SIGNED_OUT',null);
  await assert.rejects(pending, { name: 'AbortError' });
});
