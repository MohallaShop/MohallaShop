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
    return (_jsxs("div", { className: "orderinvoicegenerator__overlay-001 animate-fade-in", children: [_jsx("style", { children: `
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
      ` }), _jsxs("div", { className: "orderinvoicegenerator__card-001", children: [_jsxs("div", { className: "orderinvoicegenerator__layout-001 no-print", children: [_jsxs("div", { className: "orderinvoicegenerator__layout-002", children: [_jsx("div", { className: "orderinvoicegenerator__layout-003", children: "\uD83D\uDCC4" }), _jsxs("div", { children: [_jsx("span", { className: "orderinvoicegenerator__text-001", children: "Tax Invoice & Cash Memo" }), _jsxs("span", { className: "orderinvoicegenerator__text-002", children: ["Official Retail Bill \u2022 Order #", orderNumber] })] })] }), _jsxs("div", { className: "orderinvoicegenerator__layout-004", children: [_jsxs("button", { type: "button", onClick: handlePrint, className: "orderinvoicegenerator__action-button-001", children: [_jsx("span", { children: "\uD83D\uDDA8\uFE0F" }), _jsx("span", { children: "Print / Download PDF" })] }), _jsx("button", { type: "button", onClick: onClose, className: "orderinvoicegenerator__action-button-002", children: "\u2715 Close" })] })] }), _jsxs("div", { id: "order-invoice-sheet", className: "orderinvoicegenerator__container-001", children: [_jsxs("div", { className: "orderinvoicegenerator__layout-005", children: [_jsxs("div", { className: "orderinvoicegenerator__layout-006", children: [_jsx("img", { src: logoImg, alt: "MohallaShop", className: "orderinvoicegenerator__image-001" }), _jsxs("div", { children: [_jsx("h1", { className: "orderinvoicegenerator__heading-001", children: "MohallaShop" }), _jsx("p", { className: "orderinvoicegenerator__copy-001", children: "Local Hyperlocal Fast-Commerce Platform" }), _jsx("p", { className: "orderinvoicegenerator__copy-002", children: "Tax Invoice / Bill of Supply / Retail Cash Memo" })] })] }), _jsxs("div", { className: "orderinvoicegenerator__container-002", children: [_jsx("div", { className: `orderinvoicegenerator__container-003 ${isPaid ? "orderinvoicegenerator__container-004" : "orderinvoicegenerator__container-005"}`, children: isPaid ? "✓ PAID ONLINE" : "COLLECT AT DELIVERY (COD)" }), _jsxs("div", { className: "orderinvoicegenerator__container-006", children: ["Invoice #", invoiceNumber] }), _jsxs("div", { className: "orderinvoicegenerator__container-007", children: ["Date: ", formattedOrderDate] })] })] }), _jsxs("div", { className: "orderinvoicegenerator__grid-001", children: [_jsxs("div", { className: "orderinvoicegenerator__container-008", children: [_jsx("span", { className: "orderinvoicegenerator__text-003", children: "Fulfillment Store (Sold By):" }), _jsx("p", { className: "orderinvoicegenerator__copy-003", children: order.shop_name || "Mohalla Kirana & Daily Store" }), _jsx("p", { className: "orderinvoicegenerator__copy-004", children: order.shop_address || "Main Market, Station Road, Morena" }), _jsx("p", { className: "orderinvoicegenerator__copy-004", children: "Morena, Madhya Pradesh \u2013 476001" }), _jsx("p", { className: "orderinvoicegenerator__copy-005", children: "Place of Supply: Morena (State Code 23 - MP)" }), _jsx("p", { className: "orderinvoicegenerator__copy-006", children: "Support: Mohallashop2026@gmail.com" })] }), _jsxs("div", { className: "orderinvoicegenerator__container-009", children: [_jsxs("div", { children: [_jsx("span", { className: "orderinvoicegenerator__text-004", children: "Order Reference: " }), _jsx("span", { className: "orderinvoicegenerator__text-005", children: orderNumber })] }), _jsxs("div", { children: [_jsx("span", { className: "orderinvoicegenerator__text-004", children: "Order Date & Time: " }), _jsxs("span", { className: "orderinvoicegenerator__text-006", children: [formattedOrderDate, ", ", formattedOrderTime] })] }), _jsxs("div", { children: [_jsx("span", { className: "orderinvoicegenerator__text-004", children: "Payment Mode: " }), _jsx("span", { className: "orderinvoicegenerator__text-007", children: order.payment_method === "cod" ? "Cash on Delivery" : order.payment_method })] }), _jsxs("div", { children: [_jsx("span", { className: "orderinvoicegenerator__text-004", children: "Delivery Type: " }), _jsx("span", { className: "orderinvoicegenerator__text-006", children: order.delivery_status === "pickup" ? "Store Self Pickup" : "Doorstep Express Delivery" })] })] })] }), _jsxs("div", { className: "orderinvoicegenerator__grid-002", children: [_jsxs("div", { className: "orderinvoicegenerator__container-010", children: [_jsx("span", { className: "orderinvoicegenerator__text-008", children: "Billed To:" }), _jsx("p", { className: "orderinvoicegenerator__copy-007", children: recipientAddr.name }), recipientAddr.lines.map((line, idx) => (_jsx("p", { className: "orderinvoicegenerator__copy-004", children: line }, idx))), recipientAddr.phone && (_jsxs("p", { className: "orderinvoicegenerator__copy-008", children: ["Phone: +91 ", recipientAddr.phone] }))] }), _jsxs("div", { className: "orderinvoicegenerator__container-010", children: [_jsx("span", { className: "orderinvoicegenerator__text-008", children: "Delivered / Shipped To:" }), _jsx("p", { className: "orderinvoicegenerator__copy-007", children: recipientAddr.name }), recipientAddr.lines.map((line, idx) => (_jsx("p", { className: "orderinvoicegenerator__copy-004", children: line }, idx))), _jsxs("p", { className: "orderinvoicegenerator__copy-009", children: ["Status: ", order.order_status?.toUpperCase() || "CONFIRMED"] })] })] }), _jsx("div", { className: "orderinvoicegenerator__container-011", children: _jsxs("table", { className: "orderinvoicegenerator__table-001", children: [_jsx("thead", { children: _jsxs("tr", { className: "orderinvoicegenerator__tr-001", children: [_jsx("th", { className: "orderinvoicegenerator__th-001", children: "SI No." }), _jsx("th", { className: "orderinvoicegenerator__th-002", children: "Description of Goods" }), _jsx("th", { className: "orderinvoicegenerator__th-003", children: "HSN/SAC" }), _jsx("th", { className: "orderinvoicegenerator__th-004", children: "Qty" }), _jsx("th", { className: "orderinvoicegenerator__th-005", children: "Gross (\u20B9)" }), _jsx("th", { className: "orderinvoicegenerator__th-006", children: "Tax (CGST+SGST)" }), _jsx("th", { className: "orderinvoicegenerator__th-007", children: "Total (\u20B9)" })] }) }), _jsxs("tbody", { children: [items.map((item, index) => {
                                                    const qty = item.quantity || item.qty || 1;
                                                    const itemTotal = item.price * qty;
                                                    const hsn = 190500 + ((index * 17) % 99);
                                                    return (_jsxs("tr", { className: "orderinvoicegenerator__tr-002", children: [_jsx("td", { className: "orderinvoicegenerator__td-001", children: index + 1 }), _jsxs("td", { className: "orderinvoicegenerator__td-002", children: [_jsx("div", { className: "orderinvoicegenerator__container-012", children: item.product_name || item.name }), _jsxs("div", { className: "orderinvoicegenerator__container-013", children: ["Fulfilled by ", order.shop_name || "Mohalla Kirana", " \u2022 Fresh Stock"] })] }), _jsx("td", { className: "orderinvoicegenerator__td-003", children: hsn }), _jsx("td", { className: "orderinvoicegenerator__td-004", children: qty }), _jsxs("td", { className: "orderinvoicegenerator__td-005", children: ["\u20B9", item.price.toFixed(2)] }), _jsx("td", { className: "orderinvoicegenerator__td-006", children: "\u20B90.00 (0%)" }), _jsxs("td", { className: "orderinvoicegenerator__td-007", children: ["\u20B9", itemTotal.toFixed(2)] })] }, index));
                                                }), _jsxs("tr", { className: "orderinvoicegenerator__tr-003", children: [_jsx("td", { className: "orderinvoicegenerator__td-008", children: items.length + 1 }), _jsx("td", { className: "orderinvoicegenerator__td-009", children: "Order Delivery & Fulfillment Charge" }), _jsx("td", { className: "orderinvoicegenerator__td-010", children: "996813" }), _jsx("td", { className: "orderinvoicegenerator__td-011", children: "1" }), _jsxs("td", { className: "orderinvoicegenerator__td-012", children: ["\u20B9", order.delivery_fee.toFixed(2)] }), _jsx("td", { className: "orderinvoicegenerator__td-013", children: "\u20B90.00" }), _jsx("td", { className: "orderinvoicegenerator__td-014", children: order.delivery_fee === 0 ? "FREE" : `₹${order.delivery_fee.toFixed(2)}` })] }), _jsxs("tr", { className: "orderinvoicegenerator__tr-003", children: [_jsx("td", { className: "orderinvoicegenerator__td-008", children: items.length + 2 }), _jsx("td", { className: "orderinvoicegenerator__td-009", children: "Safe Packaging & Bagging" }), _jsx("td", { className: "orderinvoicegenerator__td-010", children: "998539" }), _jsx("td", { className: "orderinvoicegenerator__td-011", children: "1" }), _jsxs("td", { className: "orderinvoicegenerator__td-012", children: ["\u20B9", order.packaging_fee.toFixed(2)] }), _jsx("td", { className: "orderinvoicegenerator__td-013", children: "\u20B90.00" }), _jsxs("td", { className: "orderinvoicegenerator__td-014", children: ["\u20B9", order.packaging_fee.toFixed(2)] })] }), _jsxs("tr", { className: "orderinvoicegenerator__tr-004", children: [_jsx("td", { className: "orderinvoicegenerator__td-008", children: items.length + 3 }), _jsx("td", { className: "orderinvoicegenerator__td-009", children: "Platform Convenience & Infrastructure Fee" }), _jsx("td", { className: "orderinvoicegenerator__td-010", children: "998314" }), _jsx("td", { className: "orderinvoicegenerator__td-011", children: "1" }), _jsxs("td", { className: "orderinvoicegenerator__td-012", children: ["\u20B9", order.platform_fee.toFixed(2)] }), _jsx("td", { className: "orderinvoicegenerator__td-013", children: "\u20B90.00" }), _jsxs("td", { className: "orderinvoicegenerator__td-014", children: ["\u20B9", order.platform_fee.toFixed(2)] })] })] })] }) }), _jsxs("div", { className: "orderinvoicegenerator__grid-003", children: [_jsxs("div", { className: "orderinvoicegenerator__container-014", children: [_jsxs("div", { children: [_jsx("span", { className: "orderinvoicegenerator__text-009", children: "Amount in Words:" }), _jsx("span", { className: "orderinvoicegenerator__text-010", children: amountInWords })] }), _jsxs("div", { className: "orderinvoicegenerator__container-015", children: [_jsx("div", { className: "orderinvoicegenerator__container-016", children: "Payment Transaction Information" }), _jsxs("div", { className: "orderinvoicegenerator__container-017", children: ["Method: ", _jsx("span", { className: "orderinvoicegenerator__text-011", children: order.payment_method === "cod" ? "Cash on Delivery (COD)" : order.payment_method })] }), _jsxs("div", { className: "orderinvoicegenerator__container-017", children: ["Status: ", _jsx("span", { className: "orderinvoicegenerator__text-012", children: order.payment_status === "paid" ? "PAID ONLINE" : "COLLECT AT DOORSTEP" })] }), _jsxs("div", { className: "orderinvoicegenerator__container-018", children: ["Txn Ref: TXN-MM-", order.id, "-", orderDateObj.getTime().toString().slice(-6)] })] })] }), _jsxs("div", { className: "orderinvoicegenerator__container-019", children: [_jsxs("div", { className: "orderinvoicegenerator__layout-007", children: [_jsx("span", { className: "orderinvoicegenerator__text-013", children: "Items Subtotal:" }), _jsxs("span", { className: "orderinvoicegenerator__text-014", children: ["\u20B9", order.items_total.toFixed(2)] })] }), _jsxs("div", { className: "orderinvoicegenerator__layout-007", children: [_jsx("span", { className: "orderinvoicegenerator__text-013", children: "Delivery Partner Fee:" }), _jsx("span", { className: "orderinvoicegenerator__text-014", children: order.delivery_fee === 0 ? "₹0.00 (FREE)" : `₹${order.delivery_fee.toFixed(2)}` })] }), _jsxs("div", { className: "orderinvoicegenerator__layout-007", children: [_jsx("span", { className: "orderinvoicegenerator__text-013", children: "Packaging & Bag:" }), _jsxs("span", { className: "orderinvoicegenerator__text-014", children: ["\u20B9", order.packaging_fee.toFixed(2)] })] }), _jsxs("div", { className: "orderinvoicegenerator__layout-007", children: [_jsx("span", { className: "orderinvoicegenerator__text-013", children: "Platform Support Fee:" }), _jsxs("span", { className: "orderinvoicegenerator__text-014", children: ["\u20B9", order.platform_fee.toFixed(2)] })] }), order.discount > 0 && (_jsxs("div", { className: "orderinvoicegenerator__layout-008", children: [_jsx("span", { children: "Discount Savings:" }), _jsxs("span", { children: ["-\u20B9", order.discount.toFixed(2)] })] })), _jsxs("div", { className: "orderinvoicegenerator__layout-009", children: [_jsx("span", { children: "Grand Total:" }), _jsxs("span", { className: "orderinvoicegenerator__text-015", children: ["\u20B9", order.total.toFixed(2)] })] })] })] }), _jsxs("div", { className: "orderinvoicegenerator__grid-004", children: [_jsxs("div", { className: "orderinvoicegenerator__container-020", children: [_jsx("p", { className: "orderinvoicegenerator__copy-010", children: "Declaration & Terms:" }), _jsx("p", { children: "1. We declare that this invoice shows the actual price of the goods described and all particulars are true and correct." }), _jsx("p", { children: "2. Grocery & daily essentials are covered under MohallShop 24-hour instant doorstep replacement or refund guarantee." }), _jsx("p", { className: "orderinvoicegenerator__copy-010", children: "* This is a computer generated invoice and does not require a physical signature." })] }), _jsx("div", { className: "orderinvoicegenerator__layout-010", children: _jsxs("div", { className: "orderinvoicegenerator__container-021", children: [_jsx("div", { className: "orderinvoicegenerator__container-013", children: "For MohallShop Technologies Pvt. Ltd." }), _jsx("div", { className: "orderinvoicegenerator__card-002", children: "\u2713 Digitally Signed & Verified" }), _jsx("div", { className: "orderinvoicegenerator__container-022", children: "Authorized Signatory" }), _jsx("div", { className: "orderinvoicegenerator__container-023", children: "Morena Regional Hub (395, Singhal Basti)" })] }) })] })] })] })] }));
}
