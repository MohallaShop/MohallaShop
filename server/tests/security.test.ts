import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderLoginOtpEmail } from '../otp-email-template.ts';
import { authorizeRequest, signToken, verifyToken, customerIdentity, cartSession, calculateOrder, redactSecrets, sanitizeProduct, requireAdminAccess } from '../security.ts';

const secret = 'test-only-secret';

test('rider OTP uses the customer template and escapes email content', () => {
  const customerTemplate = readFileSync(new URL('../../supabase/email_templates/login_otp.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(renderLoginOtpEmail('123456', 'rider@example.com'), customerTemplate.replaceAll('{{ .Token }}', '123456').replaceAll('{{ .Email }}', 'rider@example.com'));
  assert.ok(renderLoginOtpEmail('123456', '<script>&@example.com').includes('&lt;script&gt;&amp;@example.com'));
  assert.throws(() => renderLoginOtpEmail('<html>', 'rider@example.com'));
});
const alice = { id: '11111111-1111-4111-8111-111111111111' };
const bob = { id: '22222222-2222-4222-8222-222222222222' };
const product = { id: 7, shop_id: 9, shop: 'Store', name: 'Milk', price: 60, stock: 3 };
const auth = { getUser: async token => token === 'alice' ? { data: { user: alice } } : { error: new Error('invalid') } };
const seller = { id: 2, shop_id: 9, status: 'approved' };
const lookup = async table => ({ sellers: seller, shops: { id: 9, name: 'Store' }, products: product, orders: { user_id: bob.id, shop_id: 10 } })[table] || null;
const request = (path, options = {}) => authorizeRequest({ path, method: 'GET', headers: new Headers(), url: new URL(`https://test.invalid${path}`), data: {}, auth, secret, lookup, ...options });

test('signed sessions reject tampering, expiry, wrong keys and cross-role reuse', () => {
  const token = signToken({ kind: 'seller', id: 2 }, secret);
  assert.equal(verifyToken(token, secret, 'seller').id, 2);
  for (const changed of [token + 'x', 'garbage', token.replace('.', '.x.')]) assert.equal(verifyToken(changed, secret, 'seller'), null);
  assert.equal(verifyToken(token, secret + 'x', 'seller'), null);
  assert.equal(verifyToken(token, secret, 'site'), null);
  assert.equal(verifyToken(signToken({ kind: 'site' }, secret, -1), secret, 'site'), null);
});

test('claimed IDs never replace a validated identity', () => {
  assert.throws(() => customerIdentity(null, alice.id), { status: 401 });
  assert.throws(() => customerIdentity(alice, bob.id), { status: 403 });
  assert.equal(customerIdentity(alice, alice.id), alice.id);
});

test('private customer reads reject missing, forged and wrong-owner sessions', async () => {
  await assert.rejects(request('/api/addresses'), { status: 401 });
  await assert.rejects(request('/api/orders', { headers: new Headers({ Authorization: 'Bearer fake' }) }), { status: 401 });
  await assert.rejects(request('/api/orders/4', { headers: new Headers({ Authorization: 'Bearer alice' }) }), { status: 404 });
});

test('guest sessions require entropy and never select another user cart', () => {
  assert.throws(() => cartSession(null, 'default-session'), { status: 400 });
  assert.throws(() => cartSession(null, 'x),user_id.not.is.null'), { status: 400 });
  assert.equal(cartSession(alice.id, 'anything'), `user-${alice.id}`);
});

test('seller resources require signed login and store ownership', async () => {
  for (const path of ['/api/seller/orders', '/api/seller/application', '/api/seller/document/upload', '/api/seller/inventory/adjust']) await assert.rejects(request(path), { status: 401 });
  const headers = new Headers({ 'x-seller-token': signToken({ kind: 'seller', id: 2 }, secret) });
  await assert.rejects(request('/api/seller/application', { headers, data: { sellerId: 3 } }), { status: 403 });
  await assert.rejects(request('/api/seller/products/7', { headers, lookup: async table => table === 'products' ? { shop_id: 10 } : lookup(table) }), { status: 404 });
});

test('seller list filters come from the authenticated store', async () => {
  const url = new URL('https://test.invalid/api/seller/orders?shopId=999&shopName=Victim');
  await request('/api/seller/orders', { url, headers: new Headers({ 'x-seller-token': signToken({ kind: 'seller', id: 2 }, secret) }) });
  assert.equal(url.searchParams.get('shopId'), '9');
  assert.equal(url.searchParams.get('shopName'), 'Store');
});

test('wallet and online payment claims cannot mint money', async () => {
  for (const path of ['/api/wallet/add', '/api/wallet/pay', '/api/orders/3/pay-online']) await assert.rejects(request(path, { method: 'POST', headers: new Headers({ Authorization: 'Bearer alice' }), lookup: async table => table === 'orders' ? { user_id: alice.id } : null }), { status: 503 });
});

test('checkout ignores supplied prices and uses server fees', () => {
  const result = calculateOrder([{ productId: 7, price: 1, qty: 2, total: 0 }], [product]);
  assert.equal(result.itemsTotal, 120);
  assert.equal(result.total, 166);
  assert.equal(result.items[0].price, 60);
  assert.equal(result.discount, 0);
});

test('checkout rejects invalid products, quantities and split stock bypasses', () => {
  for (const items of [[], [{ productId: 8, qty: 1 }], [{ productId: 7, qty: 1.5 }], [{ productId: 7, qty: Infinity }], [{ productId: 7, qty: 2 }, { productId: 7, qty: 2 }]]) assert.throws(() => calculateOrder(items, [product]), { status: 400 });
});

test('checkout never substitutes unknown, partial or ambiguous product names', () => {
  const catalog = [{ ...product, shop: 'Store' }, { ...product, id: 8, shop: 'Other Store' }];
  for (const item of [{ name: 'Unknown', qty: 1 }, { name: 'Mil', qty: 1 }, { name: 'Milk', qty: 1 }, { name: 'Milk', shop: 'Missing Store', qty: 1 }]) {
    assert.throws(() => calculateOrder([item], catalog), { status: 400 });
  }
  assert.equal(calculateOrder([{ name: 'Milk', shop: 'Other Store', qty: 1 }], catalog).items[0].productId, 8);
});

test('seller status aliases match fulfillment handlers and terminal orders cannot be refunded twice', async () => {
  const headers = new Headers({ 'x-seller-token': signToken({ kind: 'seller', id: 2 }, secret) });
  const owned = async table => table === 'orders' ? { shop_id: 9, order_status: 'placed' } : lookup(table);
  for (const [input, expected] of [['ready', 'ready_for_pickup'], ['accepted', 'seller_accepted'], ['cancelled', 'seller_rejected']]) {
    const data = { orderStatus: input };
    await request('/api/seller/orders/1/status', { method: 'PUT', headers, data, lookup: owned });
    assert.equal(data.orderStatus, expected);
  }
  await assert.rejects(request('/api/seller/orders/1/status', { method: 'PUT', headers, data: { orderStatus: 'delivered' }, lookup: owned }), { status: 400 });
  await assert.rejects(request('/api/seller/orders/1/status', { method: 'PUT', headers, data: { status: 'delivered' }, lookup: owned }), { status: 400 });
  await assert.rejects(request('/api/seller/orders/1/status', { method: 'PUT', headers, data: { orderStatus: 'seller_rejected' }, lookup: async table => table === 'orders' ? { shop_id: 9, order_status: 'seller_rejected' } : lookup(table) }), { status: 409 });
});

test('product writes cannot move stores, set roles or contain invalid stock', () => {
  const result = sanitizeProduct({ name: 'Milk', price: 60, stock: 3, role: 'admin', shop_id: 44, id: 88 }, 9);
  assert.equal(result.shop_id, 9);
  assert.equal(result.role, undefined);
  assert.equal(result.id, undefined);
  for (const stock of [-1, Infinity, 1.5]) assert.throws(() => sanitizeProduct({ name: 'Milk', price: 60, stock }, 9));
});

test('responses exclude password hashes and test OTPs', () => {
  assert.deepEqual(redactSecrets({ seller: { id: 2, password_hash: 'secret' }, otp: '123456', devOtp: '123456', testOtp: '123456' }), { seller: { id: 2 } });
});

test('admin API reads enforce the same permissions as the admin screens', () => {
  assert.doesNotThrow(() => requireAdminAccess('/api/admin/delivery/partners', 'GET', 'ORDER_ADMIN', ['orders.view']));
  assert.throws(() => requireAdminAccess('/api/admin/payments', 'GET', 'ORDER_ADMIN', ['orders.view']), { status: 403 });
  assert.throws(() => requireAdminAccess('/api/admin/settings', 'PUT', 'ORDER_ADMIN', ['orders.view']), { status: 403 });
  assert.doesNotThrow(() => requireAdminAccess('/api/admin/settings', 'PUT', 'SUPER_ADMIN', []));
});
