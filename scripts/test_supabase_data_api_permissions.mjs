import assert from 'node:assert';
import { supabase, supabaseAdmin, isServiceRoleConfigured } from '../server/supabase.mjs';

const client = supabase; // Test specifically with the public client (anon role)

console.log('============================================================');
console.log('MOHALLASHOP SUPABASE DATA API PERMISSIONS & RLS AUDIT TEST');
console.log('============================================================');

async function runTests() {
  let passed = 0;
  let total = 0;

  async function check(name, fn) {
    total++;
    try {
      await fn();
      console.log(`✓ [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`✗ [FAIL] ${name}: ${err.message}`);
    }
  }

  // TEST 1: Public Catalog Read (anon role)
  await check('1. Public storefront can read active shops (anon role)', async () => {
    const { data, error } = await client.from('shops').select('id, name, is_open').limit(5);
    assert(!error, `Query error: ${error?.message}`);
    assert(Array.isArray(data) && data.length > 0, 'Shops must return array with rows');
  });

  // TEST 2: Public Product Catalog Read (anon role)
  await check('2. Public storefront can read products (anon role)', async () => {
    const { data, error } = await client.from('products').select('id, name, price, stock').limit(5);
    assert(!error, `Query error: ${error?.message}`);
    assert(Array.isArray(data) && data.length > 0, 'Products must return array with rows');
  });

  // TEST 3: Sensitive Admin Tables Blocked from Anon
  await check('3. Admin users table rejects unauthorized / anonymous read', async () => {
    const { data, error } = await client.from('admin_users').select('id, username');
    // RLS denies anon access -> either error or 0 rows returned
    assert(!data || data.length === 0, 'Admin users must NEVER return rows to anon role');
  });

  // TEST 4: Sensitive OTP Tables Blocked from Anon
  await check('4. Seller OTPs table rejects unauthorized / anonymous read', async () => {
    const { data, error } = await client.from('seller_otps').select('*');
    assert(!data || data.length === 0, 'Seller OTPs must NEVER return rows to anon role');
  });

  // TEST 5: Customer Email OTPs Blocked from Anon
  await check('5. Customer Email OTPs table rejects unauthorized / anonymous read', async () => {
    const { data, error } = await client.from('email_otps').select('*');
    assert(!data || data.length === 0, 'Email OTPs must NEVER return rows to anon role');
  });

  // TEST 6: Seller Credentials & Banking Blocked from Anon
  await check('6. Sellers table rejects unauthorized / anonymous read', async () => {
    const { data, error } = await client.from('sellers').select('id, mobile, bank_name, account_number');
    assert(!data || data.length === 0, 'Sellers table must NEVER return rows to anon role');
  });

  // TEST 7: Seller Documents Blocked from Anon
  await check('7. Seller KYC documents table rejects unauthorized / anonymous read', async () => {
    const { data, error } = await client.from('seller_documents').select('*');
    assert(!data || data.length === 0, 'Seller documents must NEVER return rows to anon role');
  });

  // TEST 8: Guest Cart Operations (anon role)
  await check('8. Guest cart operations via session_id (anon role)', async () => {
    const testSessionId = `test-audit-${Date.now()}`;
    // Insert guest cart item
    const { data: inserted, error: insErr } = await client.from('cart_items').insert({
      session_id: testSessionId,
      product_id: 1,
      name: 'Audit Test Item',
      price: 10,
      mrp: 15,
      qty: 1,
      shop: 'Ramesh Kirana Store'
    }).select();

    assert(!insErr, `Insert error: ${insErr?.message}`);

    // Read back guest cart item
    const { data: readData, error: readErr } = await client.from('cart_items')
      .select('*')
      .eq('session_id', testSessionId);

    assert(!readErr, `Read error: ${readErr?.message}`);
    assert(readData && readData.length === 1, 'Guest cart item must be readable by session_id');

    // Cleanup
    await client.from('cart_items').delete().eq('session_id', testSessionId);
  });

  // TEST 9: Order Tracking Public Stepper (anon role)
  await check('9. Order tracking table allows reading status stepper (anon role)', async () => {
    const { data, error } = await client.from('order_tracking').select('id, status, title').limit(1);
    assert(!error, `Query error: ${error?.message}`);
  });

  console.log('============================================================');
  console.log(`AUDIT RESULTS: ${passed}/${total} TESTS PASSED`);
  console.log('============================================================');
}

runTests();
