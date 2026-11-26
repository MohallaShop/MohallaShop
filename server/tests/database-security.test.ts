import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

test('PostgreSQL permissions, atomic checkout, stock rollback and delivery OTP', { skip: !process.env.PGLITE_MODULE }, async () => {
  const { PGlite } = await import(pathToFileURL(process.env.PGLITE_MODULE).href);
  const db = new PGlite();
  try {
    await db.exec(await readFile(new URL('./fixtures/security-schema.sql', import.meta.url), 'utf8'));
    const migrationDir = new URL('../../supabase/migrations/', import.meta.url);
    const name = (await readdir(migrationDir)).find(name => name.endsWith('_security_access_and_atomic_checkout.sql'));
    const migration = await readFile(new URL(name, migrationDir), 'utf8');
    await db.exec(migration);
    // Reapplying must preserve the intended permissions and data.
    await db.exec(migration);
    const privileges = (await db.query(`SELECT has_table_privilege('anon','public.cart_items','SELECT') AS cart,
      has_table_privilege('anon','public.orders','SELECT') AS orders,
      has_column_privilege('authenticated','public.profiles','role','UPDATE') AS role,
      has_column_privilege('authenticated','public.profiles','internal_notes','SELECT') AS notes,
      has_function_privilege('authenticated','public.assign_delivery_order(bigint,bigint,text,text)','EXECUTE') AS assign,
      has_function_privilege('service_role','public.place_customer_order(uuid,jsonb)','EXECUTE') AS checkout`)).rows[0];
    assert.deepEqual(privileges, { cart: false, orders: false, role: false, notes: false, assign: false, checkout: true });
    const userId = '11111111-1111-4111-8111-111111111111';
    await db.exec(`INSERT INTO auth.users VALUES ('${userId}');
      INSERT INTO public.shops(id,name,is_open) VALUES(1,'Store',true);
      INSERT INTO public.products(id,shop_id,name,price,stock) VALUES(1,1,'Milk',60,3);
      INSERT INTO public.delivery_zones(id,pincode,city,state,area,is_active) VALUES(1,'476001','Morena','Madhya Pradesh','Civil Lines',true);
      INSERT INTO public.delivery_partners(id,status,kyc_status,is_online,wallet_balance) VALUES(1,'active','approved',true,0);`);
    const payload = { items: [{ productId: 1, qty: 2, price: 1 }], total: 1, discount: 999, idempotencyKey: 'isolated-check', paymentMethod: 'cod', deliveryAddress: { house: 'Test', phone: '9999999999', area: 'Civil Lines', city: 'Morena', state: 'Madhya Pradesh', pincode: '476001' } };
    const checkout = async body => (await db.query('SELECT public.place_customer_order($1,$2) AS result', [userId, body])).rows[0].result;
    const order = await checkout(payload);
    assert.equal(order.total, 166);
    assert.equal((await db.query('SELECT stock FROM public.products WHERE id=1')).rows[0].stock, 1);
    const replay = await checkout(payload);
    assert.equal(replay.orderId, order.orderId);
    assert.equal(replay.replayed, true);
    await assert.rejects(checkout({ ...payload, idempotencyKey: 'too-much', items: [{ productId: 1, qty: 2 }] }));
    assert.equal((await db.query('SELECT count(*)::integer AS n FROM public.orders')).rows[0].n, 1);
    assert.equal((await db.query('SELECT stock FROM public.products WHERE id=1')).rows[0].stock, 1);
    await assert.rejects(checkout({ ...payload, idempotencyKey: 'unknown', items: [{ productId: 1, qty: 1 }, { productId: 999, qty: 1 }] }));
    assert.equal((await db.query('SELECT stock FROM public.products WHERE id=1')).rows[0].stock, 1);
    await db.query("INSERT INTO public.delivery_assignments(order_id,rider_id,status,delivery_otp) VALUES($1,1,'OUT_FOR_DELIVERY','4321')", [order.orderId]);
    const deliver = async otp => (await db.query("SELECT public.advance_rider_delivery(1,$1,'DELIVERED',$2) AS result", [order.orderId, otp])).rows[0].result;
    assert.equal((await deliver('1234')).success, false);
    assert.equal((await deliver('4321')).success, true);
    assert.equal((await deliver('4321')).earningCredited, 0);
    assert.equal((await db.query('SELECT count(*)::integer AS n FROM public.rider_earnings_ledger')).rows[0].n, 1);
    const issue = async hash => (await db.query("SELECT public.issue_partner_otp('seller','test@example.invalid',$1) AS ok", [hash])).rows[0].ok;
    const consume = async hash => (await db.query("SELECT public.consume_partner_otp('seller','test@example.invalid',$1) AS ok", [hash])).rows[0].ok;
    assert.equal(await issue('a'.repeat(64)), true);
    assert.equal(await issue('b'.repeat(64)), false);
    for (let attempt = 0; attempt < 3; attempt++) assert.equal(await consume('b'.repeat(64)), false);
    assert.equal(await consume('a'.repeat(64)), false);
    await db.exec('SET ROLE anon');
    await assert.rejects(db.query('SELECT * FROM public.cart_items'));
    await assert.rejects(db.query('SELECT * FROM public.orders'));
    await db.exec('RESET ROLE');
    await db.exec(`GRANT ALL ON public.addresses,public.product_profit_metrics TO anon,authenticated;
      ALTER TABLE public.delivery_assignments ADD UNIQUE(order_id);`);
    const repair = await readFile(new URL('../../supabase/migrations/20261126170000_audit_assignment_and_truncate_permissions.sql', import.meta.url), 'utf8');
    await db.exec(repair);
    await db.exec(repair);
    assert.equal((await db.query("SELECT has_table_privilege('authenticated','public.addresses','TRUNCATE') AS allowed")).rows[0].allowed, false);
    assert.equal((await db.query("SELECT has_table_privilege('anon','public.product_profit_metrics','TRUNCATE') AS allowed")).rows[0].allowed, false);
    assert.equal((await db.query("SELECT has_table_privilege('authenticated','public.addresses','SELECT') AS allowed")).rows[0].allowed, true);
    await db.exec(`UPDATE public.delivery_partners SET active_orders_count=0 WHERE id=1;
      INSERT INTO public.delivery_partners(id,status,kyc_status,is_online,active_orders_count) VALUES
        (2,'inactive','approved',true,0),(3,'active','approved',false,0),(4,'active','approved',true,0);
      INSERT INTO public.orders(id,order_number,order_status) VALUES(200,'TEST-PENDING','placed'),(201,'TEST-READY','ready_for_pickup'),(202,'TEST-REJECTED','seller_rejected');`);
    const assign = async (orderId, riderId) => (await db.query('SELECT public.assign_delivery_order($1,$2) AS result', [orderId,riderId])).rows[0].result;
    assert.equal((await assign(200,1)).success, false, 'unaccepted orders cannot be claimed');
    assert.equal((await assign(202,1)).success, false, 'rejected orders cannot be claimed');
    assert.equal((await assign(201,2)).success, false, 'inactive riders cannot accept');
    assert.equal((await assign(201,3)).success, false, 'offline riders cannot accept');
    assert.equal((await assign(201,1)).success, true);
    assert.equal((await assign(201,4)).success, false, 'another rider cannot steal an assignment');
    assert.equal((await assign(201,1)).success, true, 'same-rider retry is idempotent');
    assert.equal((await db.query('SELECT active_orders_count FROM public.delivery_partners WHERE id=1')).rows[0].active_orders_count, 1);
  } finally { await db.close(); }
});
