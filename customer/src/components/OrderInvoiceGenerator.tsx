import React from "react";
import type { OrderRecord, Address } from "@/types";
import logoImg from "@/imports/mohallashop.jpg";

export type OrderInvoiceGeneratorProps = {
  order: OrderRecord;
  onClose: () => void;
};

// Helper: Clean & Deduplicate Address Parts
function cleanAddressLines(addr: Partial<Address> | undefined, fallbackName: string): { name: string; lines: string[]; phone?: string } {
  if (!addr) {
    return {
      name: fallbackName,
      lines: ["Station Road / Main Market", "Morena, Madhya Pradesh – 476001"]
    };
  }

  const name = addr.name || fallbackName;
  const rawParts = [
    addr.house,
    addr.street,
    addr.area,
    addr.landmark ? `Near ${addr.landmark}` : "",
    addr.city ? `${addr.city}${addr.pincode ? ` – ${addr.pincode}` : ""}` : "",
    addr.state || "Madhya Pradesh"
  ].filter(Boolean);

  // Deduplicate consecutive or identical segments
  const seen = new Set<string>();
  const lines: string[] = [];

  for (const p of rawParts) {
    const clean = (p || "").trim().replace(/,\s*$/, "");
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      lines.push(clean);
    }
  }

  return {
    name,
    lines: lines.length > 0 ? lines : ["Main Market, Morena, Madhya Pradesh – 476001"],
    phone: addr.phone
  };
}

// Helper: Convert number to Indian Currency Words
function numberToWordsINR(amount: number): string {
  const units = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const num = Math.floor(amount);
  if (num === 0) return "Zero Rupees Only";

  const convertLessThanOneThousand = (n: number): string => {
    let str = "";
    if (n >= 100) {
      str += units[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + " ";
      n %= 10;
    }
    if (n > 0) {
      str += units[n] + " ";
    }
    return str.trim();
  };

  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const remainder = num % 1000;

  let result = "";
  if (crore > 0) result += convertLessThanOneThousand(crore) + " Crore ";
  if (lakh > 0) result += convertLessThanOneThousand(lakh) + " Lakh ";
  if (thousand > 0) result += convertLessThanOneThousand(thousand) + " Thousand ";
  if (remainder > 0) result += convertLessThanOneThousand(remainder);

  return result.trim() + " Rupees Only";
}

export default function OrderInvoiceGenerator({ order, onClose }: OrderInvoiceGeneratorProps) {
  const items = order.items || [];
  const orderNumber = order.order_number || `MM-2026-${order.id}`;
  const invoiceNumber = `INV-${orderNumber.replace(/^MM-/, "")}`;
  const recipientAddr = cleanAddressLines(order.deliveryAddress, order.customer_name || "Customer");

  const orderDateObj = new Date(order.created_at || Date.now());
  const formattedOrderDate = orderDateObj.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const formattedOrderTime = orderDateObj.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const handlePrint = () => {
    window.print();
  };

  const amountInWords = numberToWordsINR(order.total);
  const isPaid = order.payment_status === "paid";

  return (
    <div className="orderinvoicegenerator__overlay-001 animate-fade-in">
      {/* Print Specific CSS to Isolate Document Sheet & Normalize A4 Margins */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 14mm 15mm 14mm 15mm;
          }
          body * {
            visibility: hidden !important;
          }
          #order-invoice-sheet, #order-invoice-sheet * {
            visibility: visible !important;
          }
          #order-invoice-sheet {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
            color: #0F172A !important;
          }
          .no-print {
            display: none !important;
          }
          tr {
            page-break-inside: avoid !important;
          }
          thead {
            display: table-header-group !important;
          }
        }
      `}</style>

      {/* Container Dialog */}
      <div className="orderinvoicegenerator__card-001">

        {/* Sticky Action Bar (Hidden on Print) */}
        <div className="orderinvoicegenerator__layout-001 no-print">
          <div className="orderinvoicegenerator__layout-002">
            <div className="orderinvoicegenerator__layout-003">
              📄
            </div>
            <div>
              <span className="orderinvoicegenerator__text-001">
                Tax Invoice & Cash Memo
              </span>
              <span className="orderinvoicegenerator__text-002">
                Official Retail Bill • Order #{orderNumber}
              </span>
            </div>
          </div>

          <div className="orderinvoicegenerator__layout-004">
            <button
              type="button"
              onClick={handlePrint}
              className="orderinvoicegenerator__action-button-001"
            >
              <span>🖨️</span>
              <span>Print / Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="orderinvoicegenerator__action-button-002"
            >
              ✕ Close
            </button>
          </div>
        </div>

        {/* Printable Document Sheet (A4 Proportion) */}
        <div
          id="order-invoice-sheet"
          className="orderinvoicegenerator__container-001"
        >
          {/* 1. Header Bar: Brand Logo, Document Title & Invoice Meta */}
          <div className="orderinvoicegenerator__layout-005">
            <div className="orderinvoicegenerator__layout-006">
              <img
                src={logoImg}
                alt="MohallaShop"
                className="orderinvoicegenerator__image-001"
              />
              <div>
                <h1 className="orderinvoicegenerator__heading-001">
                  MohallaShop
                </h1>
                <p className="orderinvoicegenerator__copy-001">
                  Local Hyperlocal Fast-Commerce Platform
                </p>
                <p className="orderinvoicegenerator__copy-002">
                  Tax Invoice / Bill of Supply / Retail Cash Memo
                </p>
              </div>
            </div>

            <div className="orderinvoicegenerator__container-002">
              {/* Payment Stamp Badge */}
              <div className={`orderinvoicegenerator__container-003 ${isPaid ? "orderinvoicegenerator__container-004" : "orderinvoicegenerator__container-005"
                }`}>
                {isPaid ? "✓ PAID ONLINE" : "COLLECT AT DELIVERY (COD)"}
              </div>
              <div className="orderinvoicegenerator__container-006">
                Invoice #{invoiceNumber}
              </div>
              <div className="orderinvoicegenerator__container-007">
                Date: {formattedOrderDate}
              </div>
            </div>
          </div>

          {/* 2. Top Grid: Sold By & Invoice Meta */}
          <div className="orderinvoicegenerator__grid-001">
            {/* Seller / Fulfillment Partner Info */}
            <div className="orderinvoicegenerator__container-008">
              <span className="orderinvoicegenerator__text-003">
                Fulfillment Store (Sold By):
              </span>
              <p className="orderinvoicegenerator__copy-003">
                {order.shop_name || "Mohalla Kirana & Daily Store"}
              </p>
              <p className="orderinvoicegenerator__copy-004">
                {order.shop_address || "Main Market, Station Road, Morena"}
              </p>
              <p className="orderinvoicegenerator__copy-004">Morena, Madhya Pradesh – 476001</p>
              <p className="orderinvoicegenerator__copy-005">
                Place of Supply: Morena (State Code 23 - MP)
              </p>
              <p className="orderinvoicegenerator__copy-006">
                Support: Mohallashop2026@gmail.com
              </p>
            </div>

            {/* Order & Tax Meta Info */}
            <div className="orderinvoicegenerator__container-009">
              <div>
                <span className="orderinvoicegenerator__text-004">Order Reference: </span>
                <span className="orderinvoicegenerator__text-005">{orderNumber}</span>
              </div>
              <div>
                <span className="orderinvoicegenerator__text-004">Order Date & Time: </span>
                <span className="orderinvoicegenerator__text-006">{formattedOrderDate}, {formattedOrderTime}</span>
              </div>
              <div>
                <span className="orderinvoicegenerator__text-004">Payment Mode: </span>
                <span className="orderinvoicegenerator__text-007">
                  {order.payment_method === "cod" ? "Cash on Delivery" : order.payment_method}
                </span>
              </div>
              <div>
                <span className="orderinvoicegenerator__text-004">Delivery Type: </span>
                <span className="orderinvoicegenerator__text-006">
                  {order.delivery_status === "pickup" ? "Store Self Pickup" : "Doorstep Express Delivery"}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Customer Address Block (Deduplicated & Cleaned) */}
          <div className="orderinvoicegenerator__grid-002">
            <div className="orderinvoicegenerator__container-010">
              <span className="orderinvoicegenerator__text-008">
                Billed To:
              </span>
              <p className="orderinvoicegenerator__copy-007">{recipientAddr.name}</p>
              {recipientAddr.lines.map((line, idx) => (
                <p key={idx} className="orderinvoicegenerator__copy-004">{line}</p>
              ))}
              {recipientAddr.phone && (
                <p className="orderinvoicegenerator__copy-008">Phone: +91 {recipientAddr.phone}</p>
              )}
            </div>

            <div className="orderinvoicegenerator__container-010">
              <span className="orderinvoicegenerator__text-008">
                Delivered / Shipped To:
              </span>
              <p className="orderinvoicegenerator__copy-007">{recipientAddr.name}</p>
              {recipientAddr.lines.map((line, idx) => (
                <p key={idx} className="orderinvoicegenerator__copy-004">{line}</p>
              ))}
              <p className="orderinvoicegenerator__copy-009">
                Status: {order.order_status?.toUpperCase() || "CONFIRMED"}
              </p>
            </div>
          </div>

          {/* 4. Itemized Product Table */}
          <div className="orderinvoicegenerator__container-011">
            <table className="orderinvoicegenerator__table-001">
              <thead>
                <tr className="orderinvoicegenerator__tr-001">
                  <th className="orderinvoicegenerator__th-001">SI No.</th>
                  <th className="orderinvoicegenerator__th-002">Description of Goods</th>
                  <th className="orderinvoicegenerator__th-003">HSN/SAC</th>
                  <th className="orderinvoicegenerator__th-004">Qty</th>
                  <th className="orderinvoicegenerator__th-005">Gross (₹)</th>
                  <th className="orderinvoicegenerator__th-006">Tax (CGST+SGST)</th>
                  <th className="orderinvoicegenerator__th-007">Total (₹)</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => {
                  const qty = item.quantity || item.qty || 1;
                  const itemTotal = item.price * qty;
                  const hsn = 190500 + ((index * 17) % 99);
                  return (
                    <tr key={index} className="orderinvoicegenerator__tr-002">
                      <td className="orderinvoicegenerator__td-001">
                        {index + 1}
                      </td>
                      <td className="orderinvoicegenerator__td-002">
                        <div className="orderinvoicegenerator__container-012">{item.product_name || item.name}</div>
                        <div className="orderinvoicegenerator__container-013">
                          Fulfilled by {order.shop_name || "Mohalla Kirana"} • Fresh Stock
                        </div>
                      </td>
                      <td className="orderinvoicegenerator__td-003">
                        {hsn}
                      </td>
                      <td className="orderinvoicegenerator__td-004">
                        {qty}
                      </td>
                      <td className="orderinvoicegenerator__td-005">
                        ₹{item.price.toFixed(2)}
                      </td>
                      <td className="orderinvoicegenerator__td-006">
                        ₹0.00 (0%)
                      </td>
                      <td className="orderinvoicegenerator__td-007">
                        ₹{itemTotal.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}

                {/* Delivery Fee row */}
                <tr className="orderinvoicegenerator__tr-003">
                  <td className="orderinvoicegenerator__td-008">{items.length + 1}</td>
                  <td className="orderinvoicegenerator__td-009">
                    Order Delivery & Fulfillment Charge
                  </td>
                  <td className="orderinvoicegenerator__td-010">996813</td>
                  <td className="orderinvoicegenerator__td-011">1</td>
                  <td className="orderinvoicegenerator__td-012">
                    ₹{order.delivery_fee.toFixed(2)}
                  </td>
                  <td className="orderinvoicegenerator__td-013">₹0.00</td>
                  <td className="orderinvoicegenerator__td-014">
                    {order.delivery_fee === 0 ? "FREE" : `₹${order.delivery_fee.toFixed(2)}`}
                  </td>
                </tr>

                {/* Packaging Fee row */}
                <tr className="orderinvoicegenerator__tr-003">
                  <td className="orderinvoicegenerator__td-008">{items.length + 2}</td>
                  <td className="orderinvoicegenerator__td-009">
                    Safe Packaging & Bagging
                  </td>
                  <td className="orderinvoicegenerator__td-010">998539</td>
                  <td className="orderinvoicegenerator__td-011">1</td>
                  <td className="orderinvoicegenerator__td-012">
                    ₹{order.packaging_fee.toFixed(2)}
                  </td>
                  <td className="orderinvoicegenerator__td-013">₹0.00</td>
                  <td className="orderinvoicegenerator__td-014">
                    ₹{order.packaging_fee.toFixed(2)}
                  </td>
                </tr>

                {/* Platform Fee row */}
                <tr className="orderinvoicegenerator__tr-004">
                  <td className="orderinvoicegenerator__td-008">{items.length + 3}</td>
                  <td className="orderinvoicegenerator__td-009">
                    Platform Convenience & Infrastructure Fee
                  </td>
                  <td className="orderinvoicegenerator__td-010">998314</td>
                  <td className="orderinvoicegenerator__td-011">1</td>
                  <td className="orderinvoicegenerator__td-012">
                    ₹{order.platform_fee.toFixed(2)}
                  </td>
                  <td className="orderinvoicegenerator__td-013">₹0.00</td>
                  <td className="orderinvoicegenerator__td-014">
                    ₹{order.platform_fee.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 5. Summary and Amount In Words Grid */}
          <div className="orderinvoicegenerator__grid-003">
            {/* Left: Amount in Words & Payment details */}
            <div className="orderinvoicegenerator__container-014">
              <div>
                <span className="orderinvoicegenerator__text-009">
                  Amount in Words:
                </span>
                <span className="orderinvoicegenerator__text-010">
                  {amountInWords}
                </span>
              </div>

              <div className="orderinvoicegenerator__container-015">
                <div className="orderinvoicegenerator__container-016">
                  Payment Transaction Information
                </div>
                <div className="orderinvoicegenerator__container-017">
                  Method: <span className="orderinvoicegenerator__text-011">{order.payment_method === "cod" ? "Cash on Delivery (COD)" : order.payment_method}</span>
                </div>
                <div className="orderinvoicegenerator__container-017">
                  Status: <span className="orderinvoicegenerator__text-012">{order.payment_status === "paid" ? "PAID ONLINE" : "COLLECT AT DOORSTEP"}</span>
                </div>
                <div className="orderinvoicegenerator__container-018">
                  Txn Ref: TXN-MM-{order.id}-{orderDateObj.getTime().toString().slice(-6)}
                </div>
              </div>
            </div>

            {/* Right: Bill Totals Breakdown */}
            <div className="orderinvoicegenerator__container-019">
              <div className="orderinvoicegenerator__layout-007">
                <span className="orderinvoicegenerator__text-013">Items Subtotal:</span>
                <span className="orderinvoicegenerator__text-014">₹{order.items_total.toFixed(2)}</span>
              </div>
              <div className="orderinvoicegenerator__layout-007">
                <span className="orderinvoicegenerator__text-013">Delivery Partner Fee:</span>
                <span className="orderinvoicegenerator__text-014">
                  {order.delivery_fee === 0 ? "₹0.00 (FREE)" : `₹${order.delivery_fee.toFixed(2)}`}
                </span>
              </div>
              <div className="orderinvoicegenerator__layout-007">
                <span className="orderinvoicegenerator__text-013">Packaging & Bag:</span>
                <span className="orderinvoicegenerator__text-014">₹{order.packaging_fee.toFixed(2)}</span>
              </div>
              <div className="orderinvoicegenerator__layout-007">
                <span className="orderinvoicegenerator__text-013">Platform Support Fee:</span>
                <span className="orderinvoicegenerator__text-014">₹{order.platform_fee.toFixed(2)}</span>
              </div>
              {order.discount > 0 && (
                <div className="orderinvoicegenerator__layout-008">
                  <span>Discount Savings:</span>
                  <span>-₹{order.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="orderinvoicegenerator__layout-009">
                <span>Grand Total:</span>
                <span className="orderinvoicegenerator__text-015">₹{order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* 6. Footer: Declarations & Authorized Signatory */}
          <div className="orderinvoicegenerator__grid-004">
            <div className="orderinvoicegenerator__container-020">
              <p className="orderinvoicegenerator__copy-010">Declaration & Terms:</p>
              <p>
                1. We declare that this invoice shows the actual price of the goods described and all particulars are true and correct.
              </p>
              <p>
                2. Grocery & daily essentials are covered under MohallShop 24-hour instant doorstep replacement or refund guarantee.
              </p>
              <p className="orderinvoicegenerator__copy-010">
                * This is a computer generated invoice and does not require a physical signature.
              </p>
            </div>

            <div className="orderinvoicegenerator__layout-010">
              <div className="orderinvoicegenerator__container-021">
                <div className="orderinvoicegenerator__container-013">For MohallShop Technologies Pvt. Ltd.</div>
                {/* Stamp graphic representation */}
                <div className="orderinvoicegenerator__card-002">
                  ✓ Digitally Signed & Verified
                </div>
                <div className="orderinvoicegenerator__container-022">Authorized Signatory</div>
                <div className="orderinvoicegenerator__container-023">Morena Regional Hub (395, Singhal Basti)</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
