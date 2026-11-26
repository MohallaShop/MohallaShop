import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { signToken } from '../../server/security.ts';

test('real backend enforces site access and rejects forged customer identity', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mohallashop-security-'));
  Object.assign(process.env, { SQLITE_PATH: path.join(directory, 'test.sqlite'), API_RUNTIME: 'local', NODE_ENV: 'test', SEED_DEMO_DATA: 'false', SITE_PASSWORD: 'test-only-access-password', SITE_ACCESS_ENABLED: 'true' });
  const { server } = await import('../../server/api.ts');
  const { database } = await import('../../server/database.ts');
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}`;
    const call = (route, options) => fetch(base + route, options);
    assert.equal((await call('/api/health')).status, 200);
    assert.equal((await call('/api/shops')).status, 401);
    const verify = password => call('/api/site-access/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    assert.equal((await verify('wrong')).status, 401);
    const unlock = await verify(process.env.SITE_PASSWORD);
    assert.equal(unlock.status, 200);
    const { token } = await unlock.json();
    const headers = { 'X-Site-Token': token, 'X-User-Id': '1' };
    assert.equal((await call('/api/wallet', { headers })).status, 401);
    assert.equal((await call('/api/orders?userId=1', { headers })).status, 401);
    assert.equal((await call('/api/seller/application?sellerId=1', { headers: { 'X-Site-Token': token } })).status, 401);
    for (const table of ['admin_users', 'users', 'orders']) assert.equal(database.prepare(`SELECT count(*) AS count FROM ${table}`).get().count, 0);
    database.prepare("INSERT INTO shops(id,name,category,tag,distance,delivery_time,minimum_order,rating,image_url) VALUES(1,'Same Shop One','Grocery','Grocery','1 km','20 min','99',4,'/shop.jpg'),(2,'Same Shop Two','Grocery','Grocery','1 km','20 min','99',4,'/shop.jpg')").run();
    database.prepare("INSERT INTO sellers(id,mobile,store_name,shop_id,status) VALUES(1,'9999999991','Same Shop One',1,'approved')").run();
    database.prepare("INSERT INTO users(id,name,mobile) VALUES(1,'Audit Customer','9999999992')").run();
    database.prepare("INSERT INTO orders(id,order_number,user_id,shop_id,seller_id,shop_name,items_total,total,payment_method,payment_status,delivery_address_snapshot) VALUES(1,'AUDIT-OWN',1,1,1,'Same Shop One',100,100,'cod','pending','{}'),(2,'AUDIT-OTHER',1,2,2,'Same Shop Two',200,200,'cod','pending','{}')").run();
    const sellerHeaders = { 'X-Site-Token': token, 'X-Seller-Token': signToken({ kind: 'seller', id: 1 }, process.env.JWT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SITE_PASSWORD) };
    const sellerOrders = await call('/api/seller/orders', { headers: sellerHeaders });
    assert.equal(sellerOrders.status, 200);
    assert.deepEqual((await sellerOrders.json()).orders.map(order => order.order_number), ['AUDIT-OWN']);
  } finally {
    await new Promise(resolve => server.close(resolve));
    database.close();
    assert.equal(path.dirname(path.resolve(directory)), path.resolve(tmpdir()));
    await rm(directory, { recursive: true, force: true });
  }
});
