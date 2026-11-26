import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import crypto from 'node:crypto';
import ts from 'typescript';
import { signToken } from '../security.ts';

// Execute the actual Edge handler with disposable service responses; never contact Supabase or SMTP.
test('Edge API contracts, authorization and failure handling', async t => {
  const secret = process.env.TEST_EDGE_HMAC_SECRET || crypto.randomBytes(32).toString('hex');
  const globals = globalThis as any;
  const require = createRequire(import.meta.url);
  let handler: (req: Request) => Promise<Response>;
  let failedTable = '';
  let assignmentResult: any = { success: false, error: 'Already assigned' };
  const expiresAt = Date.now() + 60000;
  const payload = Buffer.from(JSON.stringify({ id: 1, username: 'audit', role: 'SUPER_ADMIN', expiresAt })).toString('base64url');
  const adminToken = `adm.${payload}.${crypto.createHmac('sha256', secret).update(payload).digest('base64url')}`;
  const riderPayload = `1:${expiresAt}`;
  const riderToken = Buffer.from(`${riderPayload}:${crypto.createHmac('sha256', secret).update(riderPayload).digest('hex')}`).toString('base64url');
  const tables: Record<string, any[]> = {
    admin_sessions: [{ token: adminToken, expires_at: expiresAt }],
    admin_users: [{ id: 1, status: 'active', role: 'SUPER_ADMIN' }],
    delivery_zones: [{ id: 1, name: 'Test zone' }],
    delivery_partners: [{ id: 1, user_id: 'rider-user', email: 'test.rider@example.com', phone: '9876543210', status: 'active', kyc_status: 'approved', is_online: true }],
    rider_payouts: [{ id: 1, status: 'pending' }],
    delivery_assignments: [],
    sellers: [{ id: 1, shop_id: 1, status: 'approved' }],
    shops: [{ id: 1, name: 'Test store', lat: 26.5, lng: 78 }],
    orders: [{ id: 10, shop_id: 1, order_number: 'TEST-10', order_status: 'ready_for_pickup', total: 100, delivery_address_snapshot: { name: 'Test Customer', house: '1', area: 'Test Area', city: 'Morena', latitude: 26.6, longitude: 78.1 } }],
  };
  globals.__edgeDb = {
    auth: {
      getUser: async () => ({ data: { user: null } }),
      signInWithPassword: async ({ email, password }) => email === 'test.rider@example.com' && password === 'correct-test-password'
        ? { data: { user: { id: 'rider-user' } }, error: null }
        : { data: { user: null }, error: { message: 'Invalid credentials' } },
    },
    rpc: async () => ({ data: assignmentResult, error: null }),
    from(table: string) {
      let rows = structuredClone(tables[table] || []);
      let single = false;
      let count = false;
      const chain: any = new Proxy({}, { get(_target, key) {
        if (key === 'then') return (resolve: any) => resolve({ data: single ? rows[0] || null : rows, count: count ? rows.length : null, error: failedTable === table ? { message: 'Test database outage' } : null });
        return (...args: any[]) => {
          if (key === 'select') {
            count = Boolean(args[1]?.count);
            if (table === 'orders') assert.ok(!/customer_name|delivery_address(?!_snapshot)/.test(args[0]), 'offers must use real order columns');
          }
          if (key === 'eq') rows = rows.filter(row => row[args[0]] === args[1]);
          if (key === 'ilike') rows = rows.filter(row => String(row[args[0]]).toLowerCase().startsWith(args[1].replace(/%$/, '').toLowerCase()));
          if (key === 'in') rows = rows.filter(row => args[1].includes(row[args[0]]));
          if (key === 'not' && args[1] === 'in') {
            const excluded = args[2].replace(/[()"']/g, '').split(',');
            rows = rows.filter(row => !excluded.includes(String(row[args[0]])));
          }
          if (key === 'maybeSingle' || key === 'single') single = true;
          if (key === 'limit') rows = rows.slice(0, args[0]);
          return chain;
        };
      } });
      return chain;
    },
  };
  globals.Deno = { env: { get: (key: string) => ({ JWT_SECRET: secret, SUPABASE_URL: 'https://isolated.invalid', SUPABASE_SERVICE_ROLE_KEY: 'test-key' })[key] }, serve: (callback: typeof handler) => { handler = callback; } };
  const entry = new URL('../../supabase/functions/api/index.ts', import.meta.url);
  let source = readFileSync(entry, 'utf8').replace('import { createClient } from "npm:@supabase/supabase-js@2.116.0";', 'const createClient = () => globalThis.__edgeDb;');
  source = source.replace(/from "([^"]+)"/g, (match, name) => {
    if (name.startsWith('node:')) return match;
    const target = name.startsWith('npm:') ? pathToFileURL(require.resolve(name.slice(4).replace(/@\d.*$/, ''))).href : new URL(name, entry).href;
    return `from "${target}"`;
  });
  const javascript = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  await import('data:text/javascript;base64,' + Buffer.from(javascript).toString('base64'));
  const call = (path: string, credential = adminToken, method = 'GET', body?: any) => handler(new Request(`https://isolated.invalid/functions/v1/api${path}`, {
    method, headers: { 'X-Site-Token': signToken({ kind: 'site' }, secret), Authorization: `Bearer ${credential}`, 'X-Seller-Token': signToken({ kind: 'seller', id: 1 }, secret), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined,
  }));
  try {
    await t.test('rider password login accepts phone, email and a unique email username', async () => {
      for (const identifier of ['9876543210', 'test.rider@example.com', 'test.rider']) {
        const response = await call('/rider/auth/password', '', 'POST', { identifier, password: 'correct-test-password' });
        assert.equal(response.status, 200, identifier);
        assert.ok((await response.json()).token);
      }
      assert.equal((await call('/rider/auth/password', '', 'POST', { identifier: 'test.rider', password: 'wrong-password' })).status, 401);
      assert.equal((await call('/rider/auth/password', '', 'POST', { identifier: '%', password: 'correct-test-password' })).status, 400);
    });
    await t.test('shop listings contain only actual database stores', async () => {
      const response = await call('/shops');
      assert.deepEqual((await response.json()).shops.map(shop => shop.id), [1]);
    });
    await t.test('all fleet list endpoints return their existing frontend response keys', async () => {
      for (const [route, key] of [['/admin/delivery/zones', 'zones'], ['/admin/delivery/partners', 'partners'], ['/admin/delivery/assignments', 'activeDeliveries'], ['/admin/riders/payouts', 'payouts']]) {
        const response = await call(route);
        assert.equal(response.status, 200, route);
        assert.ok(Array.isArray((await response.json())[key]));
      }
    });
    await t.test('forged admin sessions and database failures never become empty success lists', async () => {
      assert.equal((await call('/admin/delivery/partners', 'forged')).status, 401);
      failedTable = 'delivery_zones';
      assert.equal((await call('/admin/delivery/zones')).status, 503);
      failedTable = '';
    });
    await t.test('offers use existing schema and the customer address snapshot', async () => {
      const response = await call('/rider/offers', riderToken);
      assert.equal(response.status, 200);
      assert.equal((await response.json()).offers[0].customerAddress, '1, Test Area, Morena');
    });
    await t.test('a rejected atomic assignment stays an HTTP failure', async () => {
      assert.equal((await call('/rider/offers/10/accept', riderToken, 'POST', {})).status, 409);
    });
    await t.test('active delivery is flattened for the rider and never includes its secret OTP', async () => {
      tables.delivery_assignments = [{ id: 1, order_id: 10, rider_id: 1, status: 'ACCEPTED', delivery_otp: '4321', orders: tables.orders[0] }];
      const response = await call('/rider/active-delivery', riderToken);
      const delivery = (await response.json()).activeDelivery;
      assert.equal(delivery.order_number, 'TEST-10');
      assert.equal(delivery.delivery_lat, 26.6);
      assert.equal(delivery.isPickupPhase, true);
      assert.equal(delivery.delivery_otp, undefined);
      assert.equal(delivery.orders, undefined);
    });
    await t.test('seller status write failures are reported to the caller', async context => {
      context.mock.method(console, 'error', (_label, error) => assert.equal(error.status, 503));
      failedTable = 'orders';
      // The ownership lookup must also fail closed before a write is attempted.
      assert.equal((await call('/seller/orders/10/status', '', 'PUT', { orderStatus: 'ready' })).status, 503);
      failedTable = '';
    });
  } finally {
    delete globals.Deno;
    delete globals.__edgeDb;
  }
});
