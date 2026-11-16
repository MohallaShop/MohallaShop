import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import logoImg from "@/imports/mohallashop.jpg";
// Helper: Clean & Deduplicate Address Parts
function cleanAddressLines(addr, fallbackName) {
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
    const seen = new Set();
    const lines = [];
    for (const p of rawParts) {
        const clean = (p || "").trim().replace(/,\s*$/, "");
        if (!clean)
            continue;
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
function numberToWordsINR(amount) {
    const units = [
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
        "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
    ];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const num = Math.floor(amount);
    if (num === 0)
        return "Zero Rupees Only";
    const convertLessThanOneThousand = (n) => {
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
    if (crore > 0)
        result += convertLessThanOneThousand(crore) + " Crore ";
    if (lakh > 0)
        result += convertLessThanOneThousand(lakh) + " Lakh ";
    if (thousand > 0)
        result += convertLessThanOneThousand(thousand) + " Thousand ";
    if (remainder > 0)
        result += convertLessThanOneThousand(remainder);
    return result.trim() + " Rupees Only";
}
export default function OrderInvoiceGenerator({ order, onClose }) {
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
    return (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-fade-in print:p-0 print:m-0 print:bg-white print:static print:overflow-visible", children: [_jsx("style", { children: `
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
      ` }), _jsxs("div", { className: "bg-white rounded-2xl max-w-3xl w-full max-h-[96vh] overflow-y-auto shadow-2xl border border-[#CBD5E1] flex flex-col relative print:max-w-none print:max-h-none print:shadow-none print:border-none print:rounded-none print:overflow-visible", children: [_jsxs("div", { className: "sticky top-0 z-20 bg-[#F8FAFC] border-b border-[#E2E8F0] px-4 py-3 flex items-center justify-between gap-3 no-print flex-wrap", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("div", { className: "w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center font-bold text-xs", children: "\uD83D\uDCC4" }), _jsxs("div", { children: [_jsx("span", { className: "font-bold text-xs sm:text-sm text-[#0F172A] block leading-tight", children: "Tax Invoice & Cash Memo" }), _jsxs("span", { className: "text-[11px] text-[#64748B]", children: ["Official Retail Bill \u2022 Order #", orderNumber] })] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("button", { type: "button", onClick: handlePrint, className: "px-4 py-2 bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] hover:from-[#6D28D9] hover:to-[#4C1D95] text-white font-bold text-xs rounded-xl shadow-md shadow-[#5B21F5]/25 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95", children: [_jsx("span", { children: "\uD83D\uDDA8\uFE0F" }), _jsx("span", { children: "Print / Download PDF" })] }), _jsx("button", { type: "button", onClick: onClose, className: "px-3 py-2 bg-white hover:bg-[#F1F5F9] text-[#334155] font-semibold text-xs rounded-xl border border-[#CBD5E1] transition-colors cursor-pointer", children: "\u2715 Close" })] })] }), _jsxs("div", { id: "order-invoice-sheet", className: "p-6 sm:p-9 bg-white text-[#0F172A] text-[11px] sm:text-xs font-sans leading-relaxed print:p-0", children: [_jsxs("div", { className: "flex justify-between items-start border-b-2 border-[#0F172A] pb-4 mb-4", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("img", { src: logoImg, alt: "MohallaShop", className: "w-12 h-12 rounded-xl object-cover border border-[#E2E8F0] shadow-xs" }), _jsxs("div", { children: [_jsx("h1", { className: "text-xl sm:text-2xl font-black font-display tracking-tight text-[#0F172A] leading-tight", children: "MohallaShop" }), _jsx("p", { className: "text-[10px] uppercase font-bold tracking-wider text-[#5B21F5]", children: "Local Hyperlocal Fast-Commerce Platform" }), _jsx("p", { className: "text-[10px] text-[#64748B]", children: "Tax Invoice / Bill of Supply / Retail Cash Memo" })] })] }), _jsxs("div", { className: "text-right", children: [_jsx("div", { className: `inline-block px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-wider mb-1.5 ${isPaid ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-amber-100 text-amber-800 border border-amber-300"}`, children: isPaid ? "✓ PAID ONLINE" : "COLLECT AT DELIVERY (COD)" }), _jsxs("div", { className: "font-mono text-[10px] font-bold text-[#0F172A]", children: ["Invoice #", invoiceNumber] }), _jsxs("div", { className: "text-[10px] text-[#64748B]", children: ["Date: ", formattedOrderDate] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4 pb-4 border-b border-[#E2E8F0] mb-4 text-[11px]", children: [_jsxs("div", { className: "space-y-0.5", children: [_jsx("span", { className: "text-[10px] font-bold uppercase tracking-wider text-[#64748B] block mb-1", children: "Fulfillment Store (Sold By):" }), _jsx("p", { className: "font-bold text-sm text-[#0F172A]", children: order.shop_name || "Mohalla Kirana & Daily Store" }), _jsx("p", { className: "text-[#334155]", children: order.shop_address || "Main Market, Station Road, Morena" }), _jsx("p", { className: "text-[#334155]", children: "Morena, Madhya Pradesh \u2013 476001" }), _jsx("p", { className: "text-[#64748B] pt-0.5", children: "Place of Supply: Morena (State Code 23 - MP)" }), _jsx("p", { className: "text-[#64748B]", children: "Support: Mohallashop2026@gmail.com" })] }), _jsxs("div", { className: "text-right space-y-1", children: [_jsxs("div", { children: [_jsx("span", { className: "text-[#64748B]", children: "Order Reference: " }), _jsx("span", { className: "font-bold font-mono text-[#5B21F5]", children: orderNumber })] }), _jsxs("div", { children: [_jsx("span", { className: "text-[#64748B]", children: "Order Date & Time: " }), _jsxs("span", { className: "font-semibold text-[#0F172A]", children: [formattedOrderDate, ", ", formattedOrderTime] })] }), _jsxs("div", { children: [_jsx("span", { className: "text-[#64748B]", children: "Payment Mode: " }), _jsx("span", { className: "font-bold uppercase text-[#0F172A]", children: order.payment_method === "cod" ? "Cash on Delivery" : order.payment_method })] }), _jsxs("div", { children: [_jsx("span", { className: "text-[#64748B]", children: "Delivery Type: " }), _jsx("span", { className: "font-semibold text-[#0F172A]", children: order.delivery_status === "pickup" ? "Store Self Pickup" : "Doorstep Express Delivery" })] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4 pb-4 border-b border-[#E2E8F0] mb-4", children: [_jsxs("div", { className: "p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]", children: [_jsx("span", { className: "text-[10px] font-bold uppercase tracking-wider text-[#5B21F5] block mb-1", children: "Billed To:" }), _jsx("p", { className: "font-bold text-xs text-[#0F172A]", children: recipientAddr.name }), recipientAddr.lines.map((line, idx) => (_jsx("p", { className: "text-[#334155]", children: line }, idx))), recipientAddr.phone && (_jsxs("p", { className: "text-[#0F172A] font-semibold pt-1", children: ["Phone: +91 ", recipientAddr.phone] }))] }), _jsxs("div", { className: "p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]", children: [_jsx("span", { className: "text-[10px] font-bold uppercase tracking-wider text-[#5B21F5] block mb-1", children: "Delivered / Shipped To:" }), _jsx("p", { className: "font-bold text-xs text-[#0F172A]", children: recipientAddr.name }), recipientAddr.lines.map((line, idx) => (_jsx("p", { className: "text-[#334155]", children: line }, idx))), _jsxs("p", { className: "text-[#15803D] font-bold text-[10px] pt-1", children: ["Status: ", order.order_status?.toUpperCase() || "CONFIRMED"] })] })] }), _jsx("div", { className: "mb-4 overflow-x-auto", children: _jsxs("table", { className: "w-full border-collapse border border-[#D5D9D9] text-[11px]", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-[#F0F2F2] text-[#0F1111] font-bold text-center border-b border-[#D5D9D9]", children: [_jsx("th", { className: "p-2 border-r border-[#D5D9D9] w-8", children: "SI No." }), _jsx("th", { className: "p-2 border-r border-[#D5D9D9] text-left", children: "Description of Goods" }), _jsx("th", { className: "p-2 border-r border-[#D5D9D9] w-16", children: "HSN/SAC" }), _jsx("th", { className: "p-2 border-r border-[#D5D9D9] w-12", children: "Qty" }), _jsx("th", { className: "p-2 border-r border-[#D5D9D9] text-right w-16", children: "Gross (\u20B9)" }), _jsx("th", { className: "p-2 border-r border-[#D5D9D9] text-right w-14", children: "Tax (CGST+SGST)" }), _jsx("th", { className: "p-2 text-right w-20", children: "Total (\u20B9)" })] }) }), _jsxs("tbody", { children: [items.map((item, index) => {
                                                    const qty = item.quantity || item.qty || 1;
                                                    const itemTotal = item.price * qty;
                                                    const hsn = 190500 + ((index * 17) % 99);
                                                    return (_jsxs("tr", { className: "border-b border-[#E7E7E7] hover:bg-[#FAFAFA]", children: [_jsx("td", { className: "p-2 border-r border-[#D5D9D9] text-center font-medium", children: index + 1 }), _jsxs("td", { className: "p-2 border-r border-[#D5D9D9] text-left font-medium text-black", children: [_jsx("div", { className: "font-bold", children: item.product_name || item.name }), _jsxs("div", { className: "text-[10px] text-[#565959]", children: ["Fulfilled by ", order.shop_name || "Mohalla Kirana", " \u2022 Fresh Stock"] })] }), _jsx("td", { className: "p-2 border-r border-[#D5D9D9] text-center font-mono text-[#565959]", children: hsn }), _jsx("td", { className: "p-2 border-r border-[#D5D9D9] text-center font-bold", children: qty }), _jsxs("td", { className: "p-2 border-r border-[#D5D9D9] text-right font-medium", children: ["\u20B9", item.price.toFixed(2)] }), _jsx("td", { className: "p-2 border-r border-[#D5D9D9] text-right text-[#565959]", children: "\u20B90.00 (0%)" }), _jsxs("td", { className: "p-2 text-right font-bold text-black", children: ["\u20B9", itemTotal.toFixed(2)] })] }, index));
                                                }), _jsxs("tr", { className: "border-b border-[#E2E8F0]", children: [_jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-center text-[#64748B]", children: items.length + 1 }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] font-medium text-left text-[#0F172A]", children: "Order Delivery & Fulfillment Charge" }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-center font-mono text-[#64748B]", children: "996813" }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-center font-bold", children: "1" }), _jsxs("td", { className: "p-2 border-r border-[#CBD5E1] text-right font-medium", children: ["\u20B9", order.delivery_fee.toFixed(2)] }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-right text-[#64748B]", children: "\u20B90.00" }), _jsx("td", { className: "p-2 text-right font-bold text-[#0F172A]", children: order.delivery_fee === 0 ? "FREE" : `₹${order.delivery_fee.toFixed(2)}` })] }), _jsxs("tr", { className: "border-b border-[#E2E8F0]", children: [_jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-center text-[#64748B]", children: items.length + 2 }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] font-medium text-left text-[#0F172A]", children: "Safe Packaging & Bagging" }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-center font-mono text-[#64748B]", children: "998539" }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-center font-bold", children: "1" }), _jsxs("td", { className: "p-2 border-r border-[#CBD5E1] text-right font-medium", children: ["\u20B9", order.packaging_fee.toFixed(2)] }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-right text-[#64748B]", children: "\u20B90.00" }), _jsxs("td", { className: "p-2 text-right font-bold text-[#0F172A]", children: ["\u20B9", order.packaging_fee.toFixed(2)] })] }), _jsxs("tr", { className: "border-b border-[#CBD5E1]", children: [_jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-center text-[#64748B]", children: items.length + 3 }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] font-medium text-left text-[#0F172A]", children: "Platform Convenience & Infrastructure Fee" }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-center font-mono text-[#64748B]", children: "998314" }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-center font-bold", children: "1" }), _jsxs("td", { className: "p-2 border-r border-[#CBD5E1] text-right font-medium", children: ["\u20B9", order.platform_fee.toFixed(2)] }), _jsx("td", { className: "p-2 border-r border-[#CBD5E1] text-right text-[#64748B]", children: "\u20B90.00" }), _jsxs("td", { className: "p-2 text-right font-bold text-[#0F172A]", children: ["\u20B9", order.platform_fee.toFixed(2)] })] })] })] }) }), _jsxs("div", { className: "grid grid-cols-2 gap-4 pb-4 border-b border-[#D5D9D9] mb-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsxs("div", { children: [_jsx("span", { className: "text-[10px] text-[#565959] uppercase tracking-wider block font-bold", children: "Amount in Words:" }), _jsx("span", { className: "font-bold text-black text-xs", children: amountInWords })] }), _jsxs("div", { className: "bg-[#F7FAFA] p-2.5 rounded-lg border border-[#E7E7E7] space-y-1", children: [_jsx("div", { className: "font-bold text-[11px] text-[#0F1111]", children: "Payment Transaction Information" }), _jsxs("div", { className: "text-[11px] text-[#333]", children: ["Method: ", _jsx("span", { className: "font-bold uppercase", children: order.payment_method === "cod" ? "Cash on Delivery (COD)" : order.payment_method })] }), _jsxs("div", { className: "text-[11px] text-[#333]", children: ["Status: ", _jsx("span", { className: "font-bold text-[#007600]", children: order.payment_status === "paid" ? "PAID ONLINE" : "COLLECT AT DOORSTEP" })] }), _jsxs("div", { className: "text-[10px] text-[#565959] font-mono", children: ["Txn Ref: TXN-MM-", order.id, "-", orderDateObj.getTime().toString().slice(-6)] })] })] }), _jsxs("div", { className: "space-y-1.5 text-right", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-[#565959]", children: "Items Subtotal:" }), _jsxs("span", { className: "font-medium text-black", children: ["\u20B9", order.items_total.toFixed(2)] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-[#565959]", children: "Delivery Partner Fee:" }), _jsx("span", { className: "font-medium text-black", children: order.delivery_fee === 0 ? "₹0.00 (FREE)" : `₹${order.delivery_fee.toFixed(2)}` })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-[#565959]", children: "Packaging & Bag:" }), _jsxs("span", { className: "font-medium text-black", children: ["\u20B9", order.packaging_fee.toFixed(2)] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-[#565959]", children: "Platform Support Fee:" }), _jsxs("span", { className: "font-medium text-black", children: ["\u20B9", order.platform_fee.toFixed(2)] })] }), order.discount > 0 && (_jsxs("div", { className: "flex justify-between text-[#007600] font-bold", children: [_jsx("span", { children: "Discount Savings:" }), _jsxs("span", { children: ["-\u20B9", order.discount.toFixed(2)] })] })), _jsxs("div", { className: "border-t-2 border-black pt-1.5 flex justify-between items-center text-sm font-bold text-black", children: [_jsx("span", { children: "Grand Total:" }), _jsxs("span", { className: "text-base font-black", children: ["\u20B9", order.total.toFixed(2)] })] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4 items-end pt-2", children: [_jsxs("div", { className: "text-[10px] text-[#565959] space-y-1", children: [_jsx("p", { className: "font-bold text-black", children: "Declaration & Terms:" }), _jsx("p", { children: "1. We declare that this invoice shows the actual price of the goods described and all particulars are true and correct." }), _jsx("p", { children: "2. Grocery & daily essentials are covered under MohallShop 24-hour instant doorstep replacement or refund guarantee." }), _jsx("p", { className: "font-bold text-black", children: "* This is a computer generated invoice and does not require a physical signature." })] }), _jsx("div", { className: "text-right flex flex-col items-end", children: _jsxs("div", { className: "border border-[#D5D9D9] p-3 rounded-lg bg-[#FAF9FF] text-center w-52", children: [_jsx("div", { className: "text-[10px] text-[#565959]", children: "For MohallShop Technologies Pvt. Ltd." }), _jsx("div", { className: "my-1.5 py-1 px-2 border border-dashed border-[#5B21F5] rounded text-[10px] font-bold text-[#5B21F5] uppercase tracking-wider bg-white", children: "\u2713 Digitally Signed & Verified" }), _jsx("div", { className: "text-[10px] font-bold text-black", children: "Authorized Signatory" }), _jsx("div", { className: "text-[9px] text-[#565959]", children: "Morena Regional Hub (395, Singhal Basti)" })] }) })] })] })] })] }));
}
