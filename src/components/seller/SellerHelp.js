import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
const FAQS = [
    {
        q: "How do I receive payments for orders?",
        a: "Orders fulfilled through MohallaShop are automatically settled to your registered bank account or UPI ID on a daily basis without delay.",
    },
    {
        q: "What is MohallaShop's commission structure?",
        a: "Currently, all neighborhood shops in Morena enjoy 0% commission on their initial orders as part of our local merchant launch program.",
    },
    {
        q: "How does customer order preparation work?",
        a: "When an order arrives in your portal, click 'Accept', pack the items into bags, and click 'Start Preparing'. Once packed, click 'Mark Ready'. When handed over, click 'Mark Delivered'.",
    },
    {
        q: "Can I take a break or close the shop during lunchtime?",
        a: "Yes! Go to 'My Store' or the dashboard and toggle Store Status to 'Paused' or 'Closed'. Customers will see your store as temporarily closed and can order when you reopen.",
    },
    {
        q: "How do I add a new product or update prices?",
        a: "Go to 'Products Catalog', click '+ Add New Item' or edit any existing product. You can update MRP, selling price, and pack size anytime.",
    },
];
export const SellerHelp = () => {
    const [openFaqIndex, setOpenFaqIndex] = useState(0);
    const [reportIssue, setReportIssue] = useState("");
    const [reportSuccess, setReportSuccess] = useState(false);
    const handleReportSubmit = (e) => {
        e.preventDefault();
        if (!reportIssue.trim())
            return;
        setReportSuccess(true);
        setReportIssue("");
        setTimeout(() => setReportSuccess(false), 4000);
    };
    return (_jsxs("div", { className: "sellersellerhelp__container-001", children: [_jsxs("div", { children: [_jsx("h2", { className: "sellersellerhelp__heading-001", children: "Help, FAQs & Merchant Support" }), _jsx("p", { className: "sellersellerhelp__copy-001", children: "Get answers to common seller questions or contact your neighborhood partner manager." })] }), _jsxs("div", { className: "sellersellerhelp__grid-001", children: [_jsxs("a", { href: "https://wa.me/916263266817?text=Hello%20MohallaShop%20Team%2C%20I%20need%20help%20with%20my%20Seller%20Portal", target: "_blank", rel: "noopener noreferrer", className: "sellersellerhelp__layout-001", children: [_jsx("div", { className: "sellersellerhelp__layout-002", children: "\uD83D\uDCAC" }), _jsxs("div", { children: [_jsx("div", { className: "sellersellerhelp__container-002", children: "24x7 WhatsApp Merchant Helpline" }), _jsx("div", { className: "sellersellerhelp__container-003", children: "+91 6263266817" }), _jsx("div", { className: "sellersellerhelp__container-004", children: "Instant chat with partner executive" })] })] }), _jsxs("a", { href: "tel:+916263266817", className: "sellersellerhelp__layout-003", children: [_jsx("div", { className: "sellersellerhelp__layout-002", children: "\uD83D\uDCDE" }), _jsxs("div", { children: [_jsx("div", { className: "sellersellerhelp__container-005", children: "Direct Phone Support" }), _jsx("div", { className: "sellersellerhelp__container-003", children: "6263266817" }), _jsx("div", { className: "sellersellerhelp__container-004", children: "Mon\u2013Sat, 08:00 AM to 09:00 PM" })] })] })] }), _jsxs("div", { className: "sellersellerhelp__card-001", children: [_jsx("h3", { className: "sellersellerhelp__heading-002", children: "Merchant Best Practice Guides" }), _jsxs("div", { className: "sellersellerhelp__grid-002", children: [_jsxs("div", { className: "sellersellerhelp__container-006", children: [_jsx("div", { className: "sellersellerhelp__container-007", children: "\uD83D\uDCE6" }), _jsx("h4", { className: "sellersellerhelp__heading-003", children: "1. Fast Order Packing" }), _jsx("p", { className: "sellersellerhelp__copy-002", children: "Pack items in under 5 minutes to ensure high ratings from local buyers." })] }), _jsxs("div", { className: "sellersellerhelp__container-006", children: [_jsx("div", { className: "sellersellerhelp__container-007", children: "\uD83C\uDFF7\uFE0F" }), _jsx("h4", { className: "sellersellerhelp__heading-003", children: "2. Short Display Names" }), _jsx("p", { className: "sellersellerhelp__copy-002", children: "Use clean display names like 'Ramesh Kirana' so cards look great on mobile." })] }), _jsxs("div", { className: "sellersellerhelp__container-006", children: [_jsx("div", { className: "sellersellerhelp__container-007", children: "\uD83D\uDCB0" }), _jsx("h4", { className: "sellersellerhelp__heading-003", children: "3. Daily Bank Payouts" }), _jsx("p", { className: "sellersellerhelp__copy-002", children: "Verify your bank IFSC code and account holder name to enable automated NEFT." })] })] })] }), _jsxs("div", { className: "sellersellerhelp__card-001", children: [_jsx("h3", { className: "sellersellerhelp__heading-002", children: "Frequently Asked Questions" }), _jsx("div", { className: "sellersellerhelp__container-008", children: FAQS.map((faq, idx) => {
                            const isOpen = openFaqIndex === idx;
                            return (_jsxs("div", { className: "sellersellerhelp__container-009", children: [_jsxs("button", { type: "button", onClick: () => setOpenFaqIndex(isOpen ? null : idx), className: "sellersellerhelp__action-button-001", children: [_jsx("span", { children: faq.q }), _jsx("span", { className: "sellersellerhelp__text-001", children: isOpen ? "−" : "+" })] }), isOpen && (_jsx("p", { className: "sellersellerhelp__copy-003", children: faq.a }))] }, faq.q));
                        }) })] }), _jsxs("div", { className: "sellersellerhelp__card-001", children: [_jsx("h3", { className: "sellersellerhelp__heading-002", children: "Report an Issue or Feedback" }), _jsx("p", { className: "sellersellerhelp__copy-004", children: "Facing an issue with stock, app performance or payouts? Let our engineering team know directly." }), reportSuccess && (_jsx("div", { className: "sellersellerhelp__container-010", children: "\u2713 Thank you! Your feedback has been received. A partner executive will reach out shortly." })), _jsxs("form", { onSubmit: handleReportSubmit, className: "sellersellerhelp__form-001", children: [_jsx("textarea", { value: reportIssue, onChange: (e) => setReportIssue(e.target.value), rows: 3, required: true, placeholder: "Describe the issue you are experiencing...", className: "sellersellerhelp__form-field-001" }), _jsx("button", { type: "submit", className: "sellersellerhelp__action-button-002", children: "Submit Report" })] })] })] }));
};
