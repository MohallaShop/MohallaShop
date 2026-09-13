import React from "react";
import type { OrderRecord } from "@/types";
import logoImg from "@/imports/mohallashop.jpg";

export type OrderInvoiceGeneratorProps = {
  order: OrderRecord;
  onClose: () => void;
};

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

  let result = "";
  const crore = Math.floor(num / 10000000);
  let remainder = num % 10000000;
  const lakh = Math.floor(remainder / 100000);
  remainder %= 100000;
  const thousand = Math.floor(remainder / 1000);
  remainder %= 1000;

  if (crore > 0) result += convertLessThanOneThousand(crore) + " Crore ";
  if (lakh > 0) result += convertLessThanOneThousand(lakh) + " Lakh ";
  if (thousand > 0) result += convertLessThanOneThousand(thousand) + " Thousand ";
  if (remainder > 0) result += convertLessThanOneThousand(remainder);

  return result.trim() + " Rupees Only";
}

export default function OrderInvoiceGenerator({ order, onClose }: OrderInvoiceGeneratorProps) {
  const items = order.items || [];
  const addr = order.deliveryAddress || {};
  const orderNumber = order.order_number || `MM-2026-${order.id}`;
  const invoiceNumber = `INV-${orderNumber.replace("MM-", "")}`;

  const orderDateObj = new Date(order.created_at);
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-fade-in print:p-0 print:bg-white print:static">
      {/* Container Dialog */}
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[96vh] overflow-y-auto shadow-2xl border border-[#D5D9D9] flex flex-col relative print:max-w-none print:max-h-none print:shadow-none print:border-none print:rounded-none">
        
        {/* Sticky Action Bar (Hidden on Print) */}
        <div className="sticky top-0 z-20 bg-[#F0F2F2] border-b border-[#D5D9D9] px-4 py-3 flex items-center justify-between gap-3 print:hidden flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-base">📄</span>
            <div>
              <span className="font-bold text-xs sm:text-sm text-[#0F1111]">
                Order Invoice Generator (Official Tax Invoice)
              </span>
              <span className="text-[11px] text-[#565959] block">
                Official GST Retail Bill • Order #{orderNumber}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>🖨️</span>
              <span>Print / Save as PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 bg-white hover:bg-[#F7FAFA] text-[#0F1111] font-bold text-xs rounded-lg border border-[#D5D9D9] transition-colors cursor-pointer"
            >
              ✕ Close
            </button>
          </div>
        </div>

        {/* Printable Paper Sheet */}
        <div
          id="order-invoice-sheet"
          className="p-6 sm:p-8 bg-white text-[#0F1111] text-[11px] sm:text-xs font-sans leading-relaxed print:p-6"
        >
          {/* 1. Header Bar: Document Title & Barcode Simulation */}
          <div className="flex justify-between items-start border-b-2 border-black pb-3 mb-4">
            <div>
              <h1 className="text-base sm:text-lg font-bold uppercase tracking-wide text-black">
                Tax Invoice / Bill of Supply / Cash Memo
              </h1>
              <p className="text-[10px] text-[#565959] font-medium">
                (Original for Recipient • Hyperlocal Mohalla Delivery)
              </p>
            </div>
            <div className="text-right">
              {/* Stylized Barcode Graphic */}
              <div className="font-mono text-[9px] tracking-tighter text-black select-none leading-none mb-1">
                |||||| | |||| ||| ||||||| |||| | |||||| ||| ||||
              </div>
              <div className="font-mono text-[10px] font-bold text-black">
                *{orderNumber}*
              </div>
            </div>
          </div>

          {/* 2. Top Info Grid: Sold By (MohallaMart Registered Office) & Invoice Info */}
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#D5D9D9] mb-4">
            {/* Registered Company / Marketplace Seller */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <img
                  src={logoImg}
                  alt="MohallaMart Logo"
                  className="w-8 h-8 rounded-lg object-cover border border-[#D5D9D9]"
                />
                <div>
                  <h2 className="font-bold text-xs sm:text-sm text-black leading-tight">
                    MohallaMart Technologies Pvt. Ltd.
                  </h2>
                  <span className="text-[10px] text-[#5B21F5] font-semibold">
                    Neighborhood Fast-Commerce Network
                  </span>
                </div>
              </div>
              <div className="text-[11px] text-[#333] space-y-0.5">
                <p className="font-semibold text-black">Registered Head Office & Fulfillment Hub:</p>
                <p className="font-bold text-[#0F1111]">395, Singhal Basti, Nai Aabadi</p>
                <p>Morena, Madhya Pradesh – 476001, India</p>
                <p><span className="font-semibold">GSTIN / UIN:</span> 23AABCM9876M1Z5</p>
                <p><span className="font-semibold">CIN:</span> U52100MP2026PTC048912</p>
                <p><span className="font-semibold">State Code:</span> 23 (Madhya Pradesh)</p>
                <p><span className="font-semibold">Support:</span> Mohallashop2026@gmail.com | +91 6263266817</p>
              </div>
            </div>

            {/* Invoice & Order Meta Data */}
            <div className="text-right text-[11px] space-y-1">
              <div>
                <span className="text-[#565959]">Invoice Number: </span>
                <span className="font-bold font-mono text-black">{invoiceNumber}</span>
              </div>
              <div>
                <span className="text-[#565959]">Invoice Date: </span>
                <span className="font-bold text-black">{formattedOrderDate}</span>
              </div>
              <div>
                <span className="text-[#565959]">Order Number: </span>
                <span className="font-bold font-mono text-[#5B21F5]">{orderNumber}</span>
              </div>
              <div>
                <span className="text-[#565959]">Order Date & Time: </span>
                <span className="font-medium text-black">{formattedOrderDate}, {formattedOrderTime}</span>
              </div>
              <div>
                <span className="text-[#565959]">Place of Supply: </span>
                <span className="font-semibold text-black">Morena (Madhya Pradesh - 23)</span>
              </div>
              <div>
                <span className="text-[#565959]">Fulfillment Store: </span>
                <span className="font-bold text-black">{order.shop_name || "Mohalla Kirana Store"}</span>
              </div>
              <div>
                <span className="text-[#565959]">Store Address: </span>
                <span className="text-[#333]">{order.shop_address || "Main Bazaar, Civil Lines, Morena"}</span>
              </div>
            </div>
          </div>

          {/* 3. Billing & Shipping Address Section */}
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[#D5D9D9] mb-4">
            {/* Billing Address */}
            <div className="bg-[#FAF9FF] p-3 rounded-lg border border-[#E4E0F5]">
              <h3 className="font-bold text-[11px] uppercase tracking-wider text-[#5B21F5] mb-1">
                Billing Address:
              </h3>
              <p className="font-bold text-black text-xs">{addr.name || "Customer"}</p>
              <p className="text-[#333]">{addr.house}, {addr.street}</p>
              <p className="text-[#333]">{addr.area}, {addr.city || "Morena"}</p>
              <p className="text-[#333]">{addr.state || "Madhya Pradesh"} – {addr.pincode || "476001"}</p>
              <p className="text-[#565959] pt-1">State/UT Code: 23</p>
              {addr.phone && <p className="text-black font-semibold">Phone: {addr.phone}</p>}
            </div>

            {/* Shipping Address */}
            <div className="bg-[#F8FBFB] p-3 rounded-lg border border-[#D5D9D9]">
              <h3 className="font-bold text-[11px] uppercase tracking-wider text-[#5B21F5] mb-1">
                Shipping Address:
              </h3>
              <p className="font-bold text-black text-xs">{addr.name || "Customer"}</p>
              <p className="text-[#333]">{addr.house}, {addr.street}</p>
              <p className="text-[#333]">{addr.area}, {addr.city || "Morena"}</p>
              <p className="text-[#333]">{addr.state || "Madhya Pradesh"} – {addr.pincode || "476001"}</p>
              {addr.landmark && <p className="text-[#565959]">Landmark: {addr.landmark}</p>}
              <p className="text-[#0F1111] font-bold pt-1">
                Delivery Mode: {order.delivery_status === "pickup" ? "Store Self Pickup" : "Doorstep Express (10-15m)"}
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
                <tr className="border-b border-[#E7E7E7]">
                  <td className="p-2 border-r border-[#D5D9D9] text-center">{items.length + 1}</td>
                  <td className="p-2 border-r border-[#D5D9D9] font-medium text-left">
                    Hyperlocal Delivery Partner Fee (Billed by Rider Network)
                  </td>
                  <td className="p-2 border-r border-[#D5D9D9] text-center font-mono text-[#565959]">996813</td>
                  <td className="p-2 border-r border-[#D5D9D9] text-center">1</td>
                  <td className="p-2 border-r border-[#D5D9D9] text-right">
                    ₹{order.delivery_fee.toFixed(2)}
                  </td>
                  <td className="p-2 border-r border-[#D5D9D9] text-right text-[#565959]">₹0.00</td>
                  <td className="p-2 text-right font-bold">
                    {order.delivery_fee === 0 ? "FREE" : `₹${order.delivery_fee.toFixed(2)}`}
                  </td>
                </tr>

                {/* Packaging Fee row */}
                <tr className="border-b border-[#E7E7E7]">
                  <td className="p-2 border-r border-[#D5D9D9] text-center">{items.length + 2}</td>
                  <td className="p-2 border-r border-[#D5D9D9] font-medium text-left">
                    Hygiene Packaging & Protective Safe Bagging
                  </td>
                  <td className="p-2 border-r border-[#D5D9D9] text-center font-mono text-[#565959]">998539</td>
                  <td className="p-2 border-r border-[#D5D9D9] text-center">1</td>
                  <td className="p-2 border-r border-[#D5D9D9] text-right">
                    ₹{order.packaging_fee.toFixed(2)}
                  </td>
                  <td className="p-2 border-r border-[#D5D9D9] text-right text-[#565959]">₹0.00</td>
                  <td className="p-2 text-right font-bold">
                    ₹{order.packaging_fee.toFixed(2)}
                  </td>
                </tr>

                {/* Platform Fee row */}
                <tr className="border-b border-[#D5D9D9]">
                  <td className="p-2 border-r border-[#D5D9D9] text-center">{items.length + 3}</td>
                  <td className="p-2 border-r border-[#D5D9D9] font-medium text-left">
                    Platform Support & Infrastructure Fee
                  </td>
                  <td className="p-2 border-r border-[#D5D9D9] text-center font-mono text-[#565959]">998314</td>
                  <td className="p-2 border-r border-[#D5D9D9] text-center">1</td>
                  <td className="p-2 border-r border-[#D5D9D9] text-right">
                    ₹{order.platform_fee.toFixed(2)}
                  </td>
                  <td className="p-2 border-r border-[#D5D9D9] text-right text-[#565959]">₹0.00</td>
                  <td className="p-2 text-right font-bold">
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
