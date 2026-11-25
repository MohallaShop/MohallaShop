import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { once } from 'node:events';

test('real backend enforces site access and rejects forged customer identity', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mohallashop-security-'));
  Object.assign(process.env, { SQLITE_PATH: path.join(directory, 'test.sqlite'), API_RUNTIME: 'local', NODE_ENV: 'test', SEED_DEMO_DATA: 'false', SITE_PASSWORD: 'test-only-access-password', SITE_ACCESS_ENABLED: 'true' });
  const { server } = await import('../../server/api.mjs');
  const { database } = await import('../../server/database.mjs');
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
  } finally {
    await new Promise(resolve => server.close(resolve));
    database.close();
    assert.equal(path.dirname(path.resolve(directory)), path.resolve(tmpdir()));
    await rm(directory, { recursive: true, force: true });
  }
});
