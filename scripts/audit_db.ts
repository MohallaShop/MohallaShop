import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("data/MohallShop.sqlite");

console.log("=== PRODUCTS COLUMNS ===");
console.log(db.prepare("PRAGMA table_info(products)").all());

console.log("=== ORDERS COLUMNS ===");
console.log(db.prepare("PRAGMA table_info(orders)").all());

console.log("=== ORDER_ITEMS COLUMNS ===");
console.log(db.prepare("PRAGMA table_info(order_items)").all());

console.log("=== SAMPLE ORDERS ===");
console.log(db.prepare("SELECT id, order_number, order_status, payment_status, created_at FROM orders LIMIT 5").all());
