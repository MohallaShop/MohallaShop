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
    <div className="sellersellerhelp__container-001">
      {/* Header */}
      <div>
        <h2 className="sellersellerhelp__heading-001">
          Help, FAQs & Merchant Support
        </h2>
        <p className="sellersellerhelp__copy-001">
          Get answers to common seller questions or contact your neighborhood partner manager.
        </p>
      </div>

      {/* Direct Contact Cards */}
      <div className="sellersellerhelp__grid-001">
        {/* WhatsApp Support */}
        <a
          href="https://wa.me/916263266817?text=Hello%20MohallaShop%20Team%2C%20I%20need%20help%20with%20my%20Seller%20Portal"
          target="_blank"
          rel="noopener noreferrer"
          className="sellersellerhelp__layout-001"
        >
          <div className="sellersellerhelp__layout-002">
            💬
          </div>
          <div>
            <div className="sellersellerhelp__container-002">24x7 WhatsApp Merchant Helpline</div>
            <div className="sellersellerhelp__container-003">+91 6263266817</div>
            <div className="sellersellerhelp__container-004">Instant chat with partner executive</div>
          </div>
        </a>

        {/* Phone Call Support */}
        <a
          href="tel:+916263266817"
          className="sellersellerhelp__layout-003"
        >
          <div className="sellersellerhelp__layout-002">
            📞
          </div>
          <div>
            <div className="sellersellerhelp__container-005">Direct Phone Support</div>
            <div className="sellersellerhelp__container-003">6263266817</div>
            <div className="sellersellerhelp__container-004">Mon–Sat, 08:00 AM to 09:00 PM</div>
          </div>
        </a>
      </div>

      {/* Seller Quick Guides */}
      <div className="sellersellerhelp__card-001">
        <h3 className="sellersellerhelp__heading-002">Merchant Best Practice Guides</h3>

        <div className="sellersellerhelp__grid-002">
          <div className="sellersellerhelp__container-006">
            <div className="sellersellerhelp__container-007">📦</div>
            <h4 className="sellersellerhelp__heading-003">1. Fast Order Packing</h4>
            <p className="sellersellerhelp__copy-002">
              Pack items in under 5 minutes to ensure high ratings from local buyers.
            </p>
          </div>

          <div className="sellersellerhelp__container-006">
            <div className="sellersellerhelp__container-007">🏷️</div>
            <h4 className="sellersellerhelp__heading-003">2. Short Display Names</h4>
            <p className="sellersellerhelp__copy-002">
              Use clean display names like &apos;Ramesh Kirana&apos; so cards look great on mobile.
            </p>
          </div>

          <div className="sellersellerhelp__container-006">
            <div className="sellersellerhelp__container-007">💰</div>
            <h4 className="sellersellerhelp__heading-003">3. Daily Bank Payouts</h4>
            <p className="sellersellerhelp__copy-002">
              Verify your bank IFSC code and account holder name to enable automated NEFT.
            </p>
          </div>
        </div>
      </div>

      {/* FAQs Accordion */}
      <div className="sellersellerhelp__card-001">
        <h3 className="sellersellerhelp__heading-002">Frequently Asked Questions</h3>

        <div className="sellersellerhelp__container-008">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.q} className="sellersellerhelp__container-009">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="sellersellerhelp__action-button-001"
                >
                  <span>{faq.q}</span>
                  <span className="sellersellerhelp__text-001">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <p className="sellersellerhelp__copy-003">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Report a Problem */}
      <div className="sellersellerhelp__card-001">
        <h3 className="sellersellerhelp__heading-002">Report an Issue or Feedback</h3>
        <p className="sellersellerhelp__copy-004">
          Facing an issue with stock, app performance or payouts? Let our engineering team know directly.
        </p>

        {reportSuccess && (
          <div className="sellersellerhelp__container-010">
            ✓ Thank you! Your feedback has been received. A partner executive will reach out shortly.
          </div>
        )}

        <form onSubmit={handleReportSubmit} className="sellersellerhelp__form-001">
          <textarea
            value={reportIssue}
            onChange={(e) => setReportIssue(e.target.value)}
            rows={3}
            required
            placeholder="Describe the issue you are experiencing..."
            className="sellersellerhelp__form-field-001"
          />

          <button
            type="submit"
            className="sellersellerhelp__action-button-002"
          >
            Submit Report
          </button>
        </form>
      </div>
    </div>
  );
};
