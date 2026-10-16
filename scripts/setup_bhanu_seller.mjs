import { database as db } from "../server/database.mjs";
import bcrypt from "bcryptjs";

async function setup() {
  const cols = db.prepare("PRAGMA table_info(sellers)").all().map(c => c.name);
  if (!cols.includes("password_hash")) {
    db.prepare("ALTER TABLE sellers ADD COLUMN password_hash TEXT").run();
    console.log("Added password_hash column to sellers table");
  }

  const rawPassword = process.env.SELLER_DEFAULT_PASSWORD || process.env.ADMIN_INITIAL_PASSWORD || "MohallaAdmin#2026!OpsKey";
  const hash = bcrypt.hashSync(rawPassword, 10);
  const mobile = "6263266817";
  const email = "bhanupratapjonwar@gmail.com";

  // Check or link a shop in shops table
  let shop = db.prepare("SELECT id FROM shops WHERE name LIKE '%Bhanu%' OR name LIKE '%Sharma Kirana%' LIMIT 1").get();
  let shopId = shop ? shop.id : 1;

  let s = db.prepare("SELECT * FROM sellers WHERE mobile = ?").get(mobile);
  if (s) {
    db.prepare(`
      UPDATE sellers 
      SET full_name = 'Bhanu Pratap Jonwar',
          store_name = 'Bhanu Kirana & Daily Needs',
          email = 'Bhanupratapjonwar@gmail.com',
          password_hash = ?,
          category = 'Grocery',
          address = 'Shop 1, Station Road, Main Market, Morena',
          city = 'Morena',
          state = 'Madhya Pradesh',
          pincode = '476001',
          status = 'approved',
          step_progress = 9,
          is_open = 1,
          shop_id = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE mobile = ?
    `).run(email, hash, shopId, mobile);
    console.log("Updated seller 6263266817 successfully");
  } else {
    db.prepare(`
      INSERT INTO sellers (mobile, email, password_hash, full_name, store_name, category, address, city, state, pincode, status, step_progress, is_open, shop_id)
      VALUES (?, ?, ?, 'Bhanu Pratap Jonwar', 'Bhanu Kirana & Daily Needs', 'Grocery', 'Shop 1, Station Road, Main Market, Morena', 'Morena', 'Madhya Pradesh', '476001', 'approved', 9, 1, ?)
    `).run(mobile, email, hash, shopId);
    console.log("Inserted seller 6263266817 successfully");
  }

  const result = db.prepare("SELECT id, mobile, email, full_name, store_name, status, password_hash IS NOT NULL as has_password, shop_id FROM sellers WHERE mobile = ?").get(mobile);
  console.log("Configured Bhanu Seller:", result);
}

setup();
