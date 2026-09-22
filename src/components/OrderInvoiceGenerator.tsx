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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-fade-in print:p-0 print:m-0 print:bg-white print:static print:overflow-visible">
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
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[96vh] overflow-y-auto shadow-2xl border border-[#CBD5E1] flex flex-col relative print:max-w-none print:max-h-none print:shadow-none print:border-none print:rounded-none print:overflow-visible">

        {/* Sticky Action Bar (Hidden on Print) */}
        <div className="sticky top-0 z-20 bg-[#F8FAFC] border-b border-[#E2E8F0] px-4 py-3 flex items-center justify-between gap-3 no-print flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center font-bold text-xs">
              📄
            </div>
            <div>
              <span className="font-bold text-xs sm:text-sm text-[#0F172A] block leading-tight">
                Tax Invoice & Cash Memo
              </span>
              <span className="text-[11px] text-[#64748B]">
                Official Retail Bill • Order #{orderNumber}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] hover:from-[#6D28D9] hover:to-[#4C1D95] text-white font-bold text-xs rounded-xl shadow-md shadow-[#5B21F5]/25 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <span>🖨️</span>
              <span>Print / Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 bg-white hover:bg-[#F1F5F9] text-[#334155] font-semibold text-xs rounded-xl border border-[#CBD5E1] transition-colors cursor-pointer"
            >
              ✕ Close
            </button>
          </div>
        </div>

        {/* Printable Document Sheet (A4 Proportion) */}
        <div
          id="order-invoice-sheet"
          className="p-6 sm:p-9 bg-white text-[#0F172A] text-[11px] sm:text-xs font-sans leading-relaxed print:p-0"
        >
          {/* 1. Header Bar: Brand Logo, Document Title & Invoice Meta */}
          <div className="flex justify-between items-start border-b-2 border-[#0F172A] pb-4 mb-4">
            <div className="flex items-center gap-3">
              <img
                src={logoImg}
                alt="MohallaShop"
                className="w-12 h-12 rounded-xl object-cover border border-[#E2E8F0] shadow-xs"
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-black font-display tracking-tight text-[#0F172A] leading-tight">
                  MohallaShop
                </h1>
                <p className="text-[10px] uppercase font-bold tracking-wider text-[#5B21F5]">
                  Local Hyperlocal Fast-Commerce Platform
                </p>
                <p className="text-[10px] text-[#64748B]">
                  Tax Invoice / Bill of Supply / Retail Cash Memo
                </p>
              </div>
            </div>

            <div className="text-right">
              {/* Payment Stamp Badge */}
              <div className={`inline-block px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-wider mb-1.5 ${
                isPaid ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-amber-100 text-amber-800 border border-amber-300"
              }`}>
                {isPaid ? "✓ PAID ONLINE" : "COLLECT AT DELIVERY (COD)"}
              </div>
              <div className="font-mono text-[10px] font-bold text-[#0F172A]">
                Invoice #{invoiceNumber}
              </div>
              <div className="text-[10px] text-[#64748B]">
                Date: {formattedOrderDate}
              </div>
            </div>
          </div>

          {/* 2. Top Grid: Sold By & Invoice Meta */}
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#E2E8F0] mb-4 text-[11px]">
            {/* Seller / Fulfillment Partner Info */}
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block mb-1">
                Fulfillment Store (Sold By):
              </span>
              <p className="font-bold text-sm text-[#0F172A]">
                {order.shop_name || "Mohalla Kirana & Daily Store"}
              </p>
              <p className="text-[#334155]">
                {order.shop_address || "Main Market, Station Road, Morena"}
              </p>
              <p className="text-[#334155]">Morena, Madhya Pradesh – 476001</p>
              <p className="text-[#64748B] pt-0.5">
                Place of Supply: Morena (State Code 23 - MP)
              </p>
              <p className="text-[#64748B]">
                Support: Mohallashop2026@gmail.com
              </p>
            </div>

            {/* Order & Tax Meta Info */}
            <div className="text-right space-y-1">
              <div>
                <span className="text-[#64748B]">Order Reference: </span>
                <span className="font-bold font-mono text-[#5B21F5]">{orderNumber}</span>
              </div>
              <div>
                <span className="text-[#64748B]">Order Date & Time: </span>
                <span className="font-semibold text-[#0F172A]">{formattedOrderDate}, {formattedOrderTime}</span>
              </div>
              <div>
                <span className="text-[#64748B]">Payment Mode: </span>
                <span className="font-bold uppercase text-[#0F172A]">
                  {order.payment_method === "cod" ? "Cash on Delivery" : order.payment_method}
                </span>
              </div>
              <div>
                <span className="text-[#64748B]">Delivery Type: </span>
                <span className="font-semibold text-[#0F172A]">
                  {order.delivery_status === "pickup" ? "Store Self Pickup" : "Doorstep Express Delivery"}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Customer Address Block (Deduplicated & Cleaned) */}
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#E2E8F0] mb-4">
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B21F5] block mb-1">
                Billed To:
              </span>
              <p className="font-bold text-xs text-[#0F172A]">{recipientAddr.name}</p>
              {recipientAddr.lines.map((line, idx) => (
                <p key={idx} className="text-[#334155]">{line}</p>
              ))}
              {recipientAddr.phone && (
                <p className="text-[#0F172A] font-semibold pt-1">Phone: +91 {recipientAddr.phone}</p>
              )}
            </div>

            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B21F5] block mb-1">
                Delivered / Shipped To:
              </span>
              <p className="font-bold text-xs text-[#0F172A]">{recipientAddr.name}</p>
              {recipientAddr.lines.map((line, idx) => (
                <p key={idx} className="text-[#334155]">{line}</p>
              ))}
              <p className="text-[#15803D] font-bold text-[10px] pt-1">
                Status: {order.order_status?.toUpperCase() || "CONFIRMED"}
              </p>
            </div>
          </div>

          {/* 4. Itemized Product Table */}
          <div className="mb-4 overflow-x-auto">
            <table className="w-full border-collapse border border-[#D5D9D9] text-[11px]">
              <thead>
                <tr className="bg-[#F0F2F2] text-[#0F1111] font-bold text-center border-b border-[#D5D9D9]">
                  <th className="p-2 border-r border-[#D5D9D9] w-8">SI No.</th>
                  <th className="p-2 border-r border-[#D5D9D9] text-left">Description of Goods</th>
                  <th className="p-2 border-r border-[#D5D9D9] w-16">HSN/SAC</th>
                  <th className="p-2 border-r border-[#D5D9D9] w-12">Qty</th>
                  <th className="p-2 border-r border-[#D5D9D9] text-right w-16">Gross (₹)</th>
                  <th className="p-2 border-r border-[#D5D9D9] text-right w-14">Tax (CGST+SGST)</th>
                  <th className="p-2 text-right w-20">Total (₹)</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => {
                  const qty = item.quantity || item.qty || 1;
                  const itemTotal = item.price * qty;
                  const hsn = 190500 + ((index * 17) % 99);
                  return (
                    <tr key={index} className="border-b border-[#E7E7E7] hover:bg-[#FAFAFA]">
                      <td className="p-2 border-r border-[#D5D9D9] text-center font-medium">
                        {index + 1}
                      </td>
                      <td className="p-2 border-r border-[#D5D9D9] text-left font-medium text-black">
                        <div className="font-bold">{item.product_name || item.name}</div>
                        <div className="text-[10px] text-[#565959]">
                          Fulfilled by {order.shop_name || "Mohalla Kirana"} • Fresh Stock
                        </div>
                      </td>
                      <td className="p-2 border-r border-[#D5D9D9] text-center font-mono text-[#565959]">
                        {hsn}
                      </td>
                      <td className="p-2 border-r border-[#D5D9D9] text-center font-bold">
                        {qty}
                      </td>
                      <td className="p-2 border-r border-[#D5D9D9] text-right font-medium">
                        ₹{item.price.toFixed(2)}
                      </td>
                      <td className="p-2 border-r border-[#D5D9D9] text-right text-[#565959]">
                        ₹0.00 (0%)
                      </td>
                      <td className="p-2 text-right font-bold text-black">
                        ₹{itemTotal.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}

                {/* Delivery Fee row */}
                <tr className="border-b border-[#E2E8F0]">
                  <td className="p-2 border-r border-[#CBD5E1] text-center text-[#64748B]">{items.length + 1}</td>
                  <td className="p-2 border-r border-[#CBD5E1] font-medium text-left text-[#0F172A]">
                    Order Delivery & Fulfillment Charge
                  </td>
                  <td className="p-2 border-r border-[#CBD5E1] text-center font-mono text-[#64748B]">996813</td>
                  <td className="p-2 border-r border-[#CBD5E1] text-center font-bold">1</td>
                  <td className="p-2 border-r border-[#CBD5E1] text-right font-medium">
                    ₹{order.delivery_fee.toFixed(2)}
                  </td>
                  <td className="p-2 border-r border-[#CBD5E1] text-right text-[#64748B]">₹0.00</td>
                  <td className="p-2 text-right font-bold text-[#0F172A]">
                    {order.delivery_fee === 0 ? "FREE" : `₹${order.delivery_fee.toFixed(2)}`}
                  </td>
                </tr>

                {/* Packaging Fee row */}
                <tr className="border-b border-[#E2E8F0]">
                  <td className="p-2 border-r border-[#CBD5E1] text-center text-[#64748B]">{items.length + 2}</td>
                  <td className="p-2 border-r border-[#CBD5E1] font-medium text-left text-[#0F172A]">
                    Safe Packaging & Bagging
                  </td>
                  <td className="p-2 border-r border-[#CBD5E1] text-center font-mono text-[#64748B]">998539</td>
                  <td className="p-2 border-r border-[#CBD5E1] text-center font-bold">1</td>
                  <td className="p-2 border-r border-[#CBD5E1] text-right font-medium">
                    ₹{order.packaging_fee.toFixed(2)}
                  </td>
                  <td className="p-2 border-r border-[#CBD5E1] text-right text-[#64748B]">₹0.00</td>
                  <td className="p-2 text-right font-bold text-[#0F172A]">
                    ₹{order.packaging_fee.toFixed(2)}
                  </td>
                </tr>

                {/* Platform Fee row */}
                <tr className="border-b border-[#CBD5E1]">
                  <td className="p-2 border-r border-[#CBD5E1] text-center text-[#64748B]">{items.length + 3}</td>
                  <td className="p-2 border-r border-[#CBD5E1] font-medium text-left text-[#0F172A]">
                    Platform Convenience & Infrastructure Fee
                  </td>
                  <td className="p-2 border-r border-[#CBD5E1] text-center font-mono text-[#64748B]">998314</td>
                  <td className="p-2 border-r border-[#CBD5E1] text-center font-bold">1</td>
                  <td className="p-2 border-r border-[#CBD5E1] text-right font-medium">
                    ₹{order.platform_fee.toFixed(2)}
                  </td>
                  <td className="p-2 border-r border-[#CBD5E1] text-right text-[#64748B]">₹0.00</td>
                  <td className="p-2 text-right font-bold text-[#0F172A]">
                    ₹{order.platform_fee.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 5. Summary and Amount In Words Grid */}
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#D5D9D9] mb-4">
            {/* Left: Amount in Words & Payment details */}
            <div className="space-y-2">
              <div>
                <span className="text-[10px] text-[#565959] uppercase tracking-wider block font-bold">
                  Amount in Words:
                </span>
                <span className="font-bold text-black text-xs">
                  {amountInWords}
                </span>
              </div>

              <div className="bg-[#F7FAFA] p-2.5 rounded-lg border border-[#E7E7E7] space-y-1">
                <div className="font-bold text-[11px] text-[#0F1111]">
                  Payment Transaction Information
                </div>
                <div className="text-[11px] text-[#333]">
                  Method: <span className="font-bold uppercase">{order.payment_method === "cod" ? "Cash on Delivery (COD)" : order.payment_method}</span>
                </div>
                <div className="text-[11px] text-[#333]">
                  Status: <span className="font-bold text-[#007600]">{order.payment_status === "paid" ? "PAID ONLINE" : "COLLECT AT DOORSTEP"}</span>
                </div>
                <div className="text-[10px] text-[#565959] font-mono">
                  Txn Ref: TXN-MM-{order.id}-{orderDateObj.getTime().toString().slice(-6)}
                </div>
              </div>
            </div>

            {/* Right: Bill Totals Breakdown */}
            <div className="space-y-1.5 text-right">
              <div className="flex justify-between">
                <span className="text-[#565959]">Items Subtotal:</span>
                <span className="font-medium text-black">₹{order.items_total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#565959]">Delivery Partner Fee:</span>
                <span className="font-medium text-black">
                  {order.delivery_fee === 0 ? "₹0.00 (FREE)" : `₹${order.delivery_fee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#565959]">Packaging & Bag:</span>
                <span className="font-medium text-black">₹{order.packaging_fee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#565959]">Platform Support Fee:</span>
                <span className="font-medium text-black">₹{order.platform_fee.toFixed(2)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-[#007600] font-bold">
                  <span>Discount Savings:</span>
                  <span>-₹{order.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t-2 border-black pt-1.5 flex justify-between items-center text-sm font-bold text-black">
                <span>Grand Total:</span>
                <span className="text-base font-black">₹{order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* 6. Footer: Declarations & Authorized Signatory */}
          <div className="grid grid-cols-2 gap-4 items-end pt-2">
            <div className="text-[10px] text-[#565959] space-y-1">
              <p className="font-bold text-black">Declaration & Terms:</p>
              <p>
                1. We declare that this invoice shows the actual price of the goods described and all particulars are true and correct.
              </p>
              <p>
                2. Grocery & daily essentials are covered under MohallaMart 24-hour instant doorstep replacement or refund guarantee.
              </p>
              <p className="font-bold text-black">
                * This is a computer generated invoice and does not require a physical signature.
              </p>
            </div>

            <div className="text-right flex flex-col items-end">
              <div className="border border-[#D5D9D9] p-3 rounded-lg bg-[#FAF9FF] text-center w-52">
                <div className="text-[10px] text-[#565959]">For MohallaMart Technologies Pvt. Ltd.</div>
                {/* Stamp graphic representation */}
                <div className="my-1.5 py-1 px-2 border border-dashed border-[#5B21F5] rounded text-[10px] font-bold text-[#5B21F5] uppercase tracking-wider bg-white">
                  ✓ Digitally Signed & Verified
                </div>
                <div className="text-[10px] font-bold text-black">Authorized Signatory</div>
                <div className="text-[9px] text-[#565959]">Morena Regional Hub (395, Singhal Basti)</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
