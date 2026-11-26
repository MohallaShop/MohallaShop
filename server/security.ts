import crypto from 'node:crypto';
import { Buffer } from 'node:buffer';
type Row = Record<string, any>;
type User = { id: string; email?: string; phone?: string; user_metadata?: Row };


export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

export function requireAdminAccess(path: string, method: string, role: string, permissions: unknown) {
  const section = path.replace(/^\/api\/admin\//, '').split('/')[0];
  if (role === 'SUPER_ADMIN' || section === 'auth') return;
  const aliases: Record<string, string> = { delivery: 'orders', riders: 'orders', 'delivery-overview': 'orders', analytics: 'reports', users: 'admins', 'audit-logs': 'audit', seo: 'settings' };
  const required = section === 'reports' ? 'reports.export' : `${aliases[section] || section}.view`;
  if (method !== 'GET' || !Array.isArray(permissions) || !permissions.some(p => p === '*' || p === required)) {
    throw new HttpError(403, 'Administrator permission required.');
  }
}

export function signToken(payload: Row, secret: string, lifetime = 8 * 60 * 60 * 1000) {
  if (!secret) throw new HttpError(503, 'Session signing is not configured.');
  const value = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + lifetime })).toString('base64url');
  return `${value}.${crypto.createHmac('sha256', secret).update(value).digest('base64url')}`;
}

export function verifyToken(token: string | null, secret: string, kind: string) {
  try {
    if (!secret || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const expected = crypto.createHmac('sha256', secret).update(parts[0]).digest();
    const actual = Buffer.from(parts[1], 'base64url');
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
    const payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
    return payload.kind === kind && Number.isFinite(payload.exp) && payload.exp > Date.now() ? payload : null;
  } catch { return null; }
}

export function redactSecrets(value: any): any {
  if (Array.isArray(value)) return value.map(redactSecrets);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => !['password_hash', 'otp', 'testOtp', 'devOtp'].includes(key))
    .map(([key, item]) => [key, redactSecrets(item)]));
}

export async function documentLinks(value: any, storage: any): Promise<any> {
  if (Array.isArray(value)) return Promise.all(value.map(item => documentLinks(item, storage)));
  if (!value || typeof value !== 'object') return value;
  const result = { ...value };
  for (const [key, item] of Object.entries(result)) {
    if (key === 'file_url' && typeof item === 'string' && item.startsWith('storage://seller-documents/')) {
      const { data, error } = await storage.from('seller-documents').createSignedUrl(item.slice('storage://seller-documents/'.length), 300);
      result[key] = !error ? data.signedUrl : null;
    } else if (item && typeof item === 'object') result[key] = await documentLinks(item, storage);
  }
  return result;
}

export async function authenticatedUser(headers: Headers, auth: any): Promise<User | null> {
  const authorization = headers.get('authorization') || '';
  if (!authorization.startsWith('Bearer ')) return null;
  const { data, error } = await auth.getUser(authorization.slice(7));
  if (error || !data?.user?.id) throw new HttpError(401, 'Please sign in again.');
  return data.user;
}

export function customerIdentity(user: User | null, claimedId: unknown) {
  if (!user && claimedId) throw new HttpError(401, 'Authentication required.');
  if (user && claimedId && String(claimedId) !== user.id) throw new HttpError(403, 'User identity does not match your session.');
  return user?.id || null;
}

export function cartSession(userId: string | null | undefined, sessionId: string | null | undefined) {
  if (userId) return `user-${userId}`;
  if (!/^[a-zA-Z0-9-]{32,80}$/.test(sessionId || '')) throw new HttpError(400, 'A secure cart session is required.');
  return sessionId;
}

export function requireOwner(record: Row | null, userId: string, localUserId?: number) {
  if (!record || !(record.user_id === userId || (localUserId != null && Number(record.user_id) === localUserId))) {
    throw new HttpError(404, 'Record not found.');
  }
}

export function requireSellerResource(record: Row | null, shopId: number) {
  if (!record || !shopId || Number(record.shop_id) !== Number(shopId)) throw new HttpError(404, 'Record not found in your store.');
}

export function sanitizeProduct(data: Row, shopId: number) {
  const name = String(data.name || '').trim();
  const price = Number(data.price);
  const stock = Number(data.stock);
  const oldPrice = Number(data.mrp ?? data.old_price ?? price);
  if (!name || name.length > 200 || !Number.isSafeInteger(price) || price < 0 || price > 1000000 ||
      !Number.isSafeInteger(stock) || stock < 0 || stock > 1000000 || !Number.isSafeInteger(oldPrice) || oldPrice < price) {
    throw new HttpError(400, 'Enter a product name, valid whole-rupee price, MRP and stock.');
  }
  const image = String(data.image_url || data.img || '');
  if (image && !/^\/(?!\/)|^https:\/\//.test(image)) throw new HttpError(400, 'Invalid product image URL.');
  return { shop_id: shopId, name, price, stock, old_price: oldPrice, image_url: image, category: String(data.category || 'Grocery').slice(0, 100) };
}

export function calculateOrder(items: Row[], products: Row[]) {
  if (!Array.isArray(items) || !items.length || items.length > 100) throw new HttpError(400, 'Choose between 1 and 100 products.');
  const normalized = items.map(item => {
    const id = Number(item.productId || item.product_id || item.id);
    const itemName = String(item.name || "").trim().toLowerCase();
    const itemShop = String(item.shop || "").trim().toLowerCase();
    const matches = products.filter(p => p.name.trim().toLowerCase() === itemName && (!itemShop || p.shop?.trim().toLowerCase() === itemShop));
    const product = id
      ? products.find(p => Number(p.id) === id)
      : matches.length === 1 ? matches[0] : undefined;
    const qty = Number(item.qty ?? item.quantity ?? 1);
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > 100) throw new HttpError(400, 'Invalid product or quantity. Refresh your cart.');
    const price = Number(product.price);
    if (!Number.isFinite(price) || price < 0) throw new HttpError(400, 'Product price is unavailable.');
    return { ...item, productId: product.id, product_id: product.id, name: product.name, price, mrp: product.mrp, qty, quantity: qty, total: Math.round(price * qty * 100) / 100 };
  });
  // Combining duplicate lines prevents splitting quantities to bypass the stock check.
  for (const product of products) {
    const qty = normalized.filter(i => Number(i.productId) === Number(product.id)).reduce((n, i) => n + i.qty, 0);
    if (qty && product.stock != null && qty > Number(product.stock)) throw new HttpError(400, `Insufficient stock for ${product.name}.`);
  }
  const itemsTotal = Math.round(normalized.reduce((n, i) => n + i.total, 0) * 100) / 100;
  const deliveryFee = itemsTotal >= 199 ? 0 : 40;
  const platformFee = 6;
  return { items: normalized, itemsTotal, deliveryFee, packagingFee: 0, platformFee, discount: 0, taxes: 0, total: Math.round((itemsTotal + deliveryFee + platformFee) * 100) / 100 };
}

export async function authorizeRequest({ path, method, headers, url, data, auth, secret, lookup }: { path: string; method: string; headers: Headers; url: URL; data: Row; auth: any; secret: string; lookup: (table: string, id: any, column?: string) => Promise<Row | null> }) {
  let user: User | null = null;
  let seller: Row | null = null;
  const isCustomer = /^\/api\/(cart|addresses|orders|tracking|wallet)(\/|$)/.test(path);
  if (isCustomer) {
    user = await authenticatedUser(headers, auth);
    customerIdentity(user, headers.get('x-user-id') || url.searchParams.get('userId') || data.userId);
    if (!user && !path.startsWith('/api/cart')) throw new HttpError(401, 'Authentication required.');
    data.userId = user?.id || null;
    if (user) url.searchParams.set('userId', user.id);
    if (path.startsWith('/api/cart')) {
      data.sessionId = cartSession(user?.id, headers.get('x-session-id') || url.searchParams.get('sessionId') || data.sessionId);
      url.searchParams.set('sessionId', data.sessionId);
    }
    const match = path.match(/^\/api\/(orders|tracking)\/([^/]+)/);
    if (match) {
      if (!user) throw new HttpError(401, "Authentication required.");
      const order = await lookup('orders', match[2], /^\d+$/.test(match[2]) ? 'id' : 'order_number');
      const localUser = await lookup('users', user.id, 'supabase_uid');
      requireOwner(order, user.id, localUser?.id);
    }
  }
  const publicSeller = ['/api/seller/login', '/api/seller/otp/send', '/api/seller/otp/verify'];
  if (path.startsWith('/api/seller/') && !publicSeller.includes(path)) {
    const session = verifyToken(headers.get('x-seller-token'), secret, 'seller');
    if (!session) throw new HttpError(401, 'Seller login required.');
    seller = await lookup('sellers', session.id);
    if (!seller || ['suspended', 'blocked', 'rejected'].includes(seller.status)) throw new HttpError(403, 'Seller account is not active.');
    const claimedId = data.sellerId || url.searchParams.get('sellerId') || headers.get('x-seller-id');
    if (claimedId && Number(claimedId) !== Number(seller.id)) throw new HttpError(403, 'Seller identity does not match your session.');
    const registration = /\/seller\/(application|document|status|session)/.test(path);
    if (!registration && seller.status !== 'approved') throw new HttpError(403, 'Store approval is required.');
    if (data.shop_id != null && Number(data.shop_id) !== Number(seller.shop_id)) throw new HttpError(403, 'Store does not belong to your account.');
    if (data.shopId != null && Number(data.shopId) !== Number(seller.shop_id)) throw new HttpError(403, 'Store does not belong to your account.');
    if (path === '/api/seller/store' && method !== 'GET') {
      const allowed = ['name', 'description', 'address', 'phone', 'open_time', 'close_time', 'is_open', 'min_order_amount', 'delivery_time', 'image_url'];
      for (const key of Object.keys(data)) if (!allowed.includes(key)) delete data[key];
    }
    data.sellerId = seller.id;
    url.searchParams.set('sellerId', String(seller.id));
    if (!registration) {
      data.shopId = seller.shop_id;
      data.shop_id = seller.shop_id;
      url.searchParams.set('shopId', String(seller.shop_id));
      const shop = await lookup('shops', seller.shop_id);
      if (!shop) throw new HttpError(404, 'Store not found.');
      url.searchParams.set('shopName', shop.name);
      const productId = path.match(/^\/api\/seller\/products\/(\d+)/)?.[1] || data.productId;
      if (productId) requireSellerResource(await lookup('products', productId), seller.shop_id);
      const orderId = path.match(/^\/api\/seller\/orders\/(\d+)/)?.[1];
      if (orderId) {
        const order = await lookup('orders', orderId);
        if (!order || !(Number(order.shop_id) === Number(seller.shop_id) || Number(order.seller_id) === Number(seller.id))) throw new HttpError(404, 'Order not found in your store.');
        data.orderStatus = data.orderStatus || data.status;
        const aliases: Record<string, string> = { accepted: 'seller_accepted', confirmed: 'seller_accepted', ready: 'ready_for_pickup', rejected: 'seller_rejected', cancelled: 'seller_rejected' };
        if (data.orderStatus) data.orderStatus = aliases[data.orderStatus] || data.orderStatus;
        const statuses = ['seller_accepted', 'preparing', 'ready_for_pickup', 'seller_rejected'];
        if (data.orderStatus && !statuses.includes(data.orderStatus)) throw new HttpError(400, 'Invalid seller order status.');
        if (data.deliveryStatus) throw new HttpError(400, 'Delivery status is managed by the delivery service.');
        if (['delivered', 'completed', 'cancelled', 'seller_rejected', 'rejected'].includes(order.order_status)) throw new HttpError(409, 'This order can no longer be changed by the seller.');
      }
    }
  }
  if (/^\/api\/wallet\/(add|pay)$/.test(path) || /\/pay(-online)?$/.test(path)) throw new HttpError(503, 'Online payments are unavailable until verified gateway processing is configured.');
  return { user, seller, data };
}
