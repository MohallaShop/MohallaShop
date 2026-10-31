import React, { useState } from "react";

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

export const SellerHelp: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [reportIssue, setReportIssue] = useState("");
  const [reportSuccess, setReportSuccess] = useState(false);

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportIssue.trim()) return;
    setReportSuccess(true);
    setReportIssue("");
    setTimeout(() => setReportSuccess(false), 4000);
  };

  return (
    <div className="seller-spacing-space-y-6 seller-sizing-w-full seller-sizing-max-w-1560px">
      {/* Header */}
      <div>
        <h2 className="seller-color-text-xl seller-type-font-bold seller-type-font-display seller-color-text-1e1b4b">
          Help, FAQs & Merchant Support
        </h2>
        <p className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5">
          Get answers to common seller questions or contact your neighborhood partner manager.
        </p>
      </div>

      {/* Direct Contact Cards */}
      <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-spacing-gap-4">
        {/* WhatsApp Support */}
        <a
          href="https://wa.me/916263266817?text=Hello%20MohallaShop%20Team%2C%20I%20need%20help%20with%20my%20Seller%20Portal"
          target="_blank"
          rel="noopener noreferrer"
          className="seller-spacing-p-5 seller-surface-rounded-3xl seller-type-bg-ede9fe-60 seller-surface-border seller-color-border-86efac seller-hover-color-border-5b21f5 seller-interaction-transition-all seller-layout-flex seller-layout-items-center seller-spacing-gap-3-5 seller-interaction-group seller-interaction-cursor-pointer"
        >
          <div className="seller-sizing-w-12 seller-sizing-h-12 seller-surface-rounded-2xl seller-type-bg-5b21f5 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-2xl seller-surface-shadow-sm seller-layout-shrink-0 seller-group-hover-interaction-scale-105 seller-interaction-transition-transform">
            💬
          </div>
          <div>
            <div className="seller-type-text-xs seller-color-text-4c1d95 seller-type-font-bold">24x7 WhatsApp Merchant Helpline</div>
            <div className="seller-type-text-sm seller-type-font-black seller-color-text-1e1b4b">+91 6263266817</div>
            <div className="seller-color-text-10px seller-color-text-475569 seller-spacing-mt-0-5">Instant chat with partner executive</div>
          </div>
        </a>

        {/* Phone Call Support */}
        <a
          href="tel:+916263266817"
          className="seller-spacing-p-5 seller-surface-rounded-3xl seller-type-bg-ede9fe-60 seller-surface-border seller-color-border-ddd6fe seller-hover-color-border-5b21f5 seller-interaction-transition-all seller-layout-flex seller-layout-items-center seller-spacing-gap-3-5 seller-interaction-group seller-interaction-cursor-pointer"
        >
          <div className="seller-sizing-w-12 seller-sizing-h-12 seller-surface-rounded-2xl seller-type-bg-5b21f5 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-2xl seller-surface-shadow-sm seller-layout-shrink-0 seller-group-hover-interaction-scale-105 seller-interaction-transition-transform">
            📞
          </div>
          <div>
            <div className="seller-type-text-xs seller-color-text-5b21f5 seller-type-font-bold">Direct Phone Support</div>
            <div className="seller-type-text-sm seller-type-font-black seller-color-text-1e1b4b">6263266817</div>
            <div className="seller-color-text-10px seller-color-text-475569 seller-spacing-mt-0-5">Mon–Sat, 08:00 AM to 09:00 PM</div>
          </div>
        </a>
      </div>

      {/* Seller Quick Guides */}
      <div className="seller-type-bg-white seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-xs seller-spacing-space-y-3">
        <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-1e1b4b">Merchant Best Practice Guides</h3>

        <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-3 seller-spacing-gap-3">
          <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-f8fafc seller-surface-border seller-color-border-e2e8f0">
            <div className="seller-type-text-lg seller-spacing-mb-1">📦</div>
            <h4 className="seller-type-font-bold seller-type-text-xs seller-color-text-1e1b4b">1. Fast Order Packing</h4>
            <p className="seller-color-text-11px seller-color-text-64748b seller-spacing-mt-0-5">
              Pack items in under 5 minutes to ensure high ratings from local buyers.
            </p>
          </div>

          <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-f8fafc seller-surface-border seller-color-border-e2e8f0">
            <div className="seller-type-text-lg seller-spacing-mb-1">🏷️</div>
            <h4 className="seller-type-font-bold seller-type-text-xs seller-color-text-1e1b4b">2. Short Display Names</h4>
            <p className="seller-color-text-11px seller-color-text-64748b seller-spacing-mt-0-5">
              Use clean display names like &apos;Ramesh Kirana&apos; so cards look great on mobile.
            </p>
          </div>

          <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-f8fafc seller-surface-border seller-color-border-e2e8f0">
            <div className="seller-type-text-lg seller-spacing-mb-1">💰</div>
            <h4 className="seller-type-font-bold seller-type-text-xs seller-color-text-1e1b4b">3. Daily Bank Payouts</h4>
            <p className="seller-color-text-11px seller-color-text-64748b seller-spacing-mt-0-5">
              Verify your bank IFSC code and account holder name to enable automated NEFT.
            </p>
          </div>
        </div>
      </div>

      {/* FAQs Accordion */}
      <div className="seller-type-bg-white seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-xs seller-spacing-space-y-3">
        <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-1e1b4b">Frequently Asked Questions</h3>

        <div className="seller-surface-divide-y seller-surface-divide-f1f5f9">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.q} className="seller-spacing-py-3">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="seller-sizing-w-full seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-color-text-left seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-interaction-cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <span className="seller-type-text-sm seller-type-font-normal seller-color-text-94a3b8 seller-spacing-ml-2">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <p className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-2 seller-type-leading-relaxed seller-spacing-pl-1">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Report a Problem */}
      <div className="seller-type-bg-white seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-xs seller-spacing-space-y-3">
        <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-1e1b4b">Report an Issue or Feedback</h3>
        <p className="seller-type-text-xs seller-color-text-64748b">
          Facing an issue with stock, app performance or payouts? Let our engineering team know directly.
        </p>

        {reportSuccess && (
          <div className="seller-spacing-p-3 seller-surface-rounded-xl seller-type-bg-ede9fe seller-color-text-4c1d95 seller-type-text-xs seller-type-font-bold">
            ✓ Thank you! Your feedback has been received. A partner executive will reach out shortly.
          </div>
        )}

        <form onSubmit={handleReportSubmit} className="seller-spacing-space-y-3">
          <textarea
            value={reportIssue}
            onChange={(e) => setReportIssue(e.target.value)}
            rows={3}
            required
            placeholder="Describe the issue you are experiencing..."
            className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
          />

          <button
            type="submit"
            className="seller-spacing-px-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-bold seller-type-text-xs seller-surface-shadow-xs seller-interaction-transition-colors seller-interaction-cursor-pointer"
          >
            Submit Report
          </button>
        </form>
      </div>
    </div>
  );
};
