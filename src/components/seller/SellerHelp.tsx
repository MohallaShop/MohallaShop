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
    <div className="space-y-6 w-full max-w-[1560px]">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
          Help, FAQs & Merchant Support
        </h2>
        <p className="text-xs text-[#64748B] mt-0.5">
          Get answers to common seller questions or contact your neighborhood partner manager.
        </p>
      </div>

      {/* Direct Contact Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* WhatsApp Support */}
        <a
          href="https://wa.me/919826012345?text=Hello%20MohallaShop%20Team%2C%20I%20need%20help%20with%20my%20Seller%20Portal"
          target="_blank"
          rel="noopener noreferrer"
          className="p-5 rounded-3xl bg-[#EDE9FE]/60 border border-[#86EFAC] hover:border-[#5B21F5] transition-all flex items-center gap-3.5 group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#5B21F5] text-white flex items-center justify-center text-2xl shadow-sm shrink-0 group-hover:scale-105 transition-transform">
            💬
          </div>
          <div>
            <div className="text-xs text-[#4C1D95] font-bold">24x7 WhatsApp Merchant Helpline</div>
            <div className="text-sm font-black text-[#1E1B4B]">+91 98260 12345</div>
            <div className="text-[10px] text-[#475569] mt-0.5">Instant chat with partner executive</div>
          </div>
        </a>

        {/* Phone Call Support */}
        <a
          href="tel:+919826012345"
          className="p-5 rounded-3xl bg-[#EDE9FE]/60 border border-[#DDD6FE] hover:border-[#5B21F5] transition-all flex items-center gap-3.5 group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#5B21F5] text-white flex items-center justify-center text-2xl shadow-sm shrink-0 group-hover:scale-105 transition-transform">
            📞
          </div>
          <div>
            <div className="text-xs text-[#5B21F5] font-bold">Direct Phone Support</div>
            <div className="text-sm font-black text-[#1E1B4B]">07532-280123</div>
            <div className="text-[10px] text-[#475569] mt-0.5">Mon–Sat, 08:00 AM to 09:00 PM</div>
          </div>
        </a>
      </div>

      {/* Seller Quick Guides */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-3">
        <h3 className="font-bold text-sm text-[#1E1B4B]">Merchant Best Practice Guides</h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-lg mb-1">📦</div>
            <h4 className="font-bold text-xs text-[#1E1B4B]">1. Fast Order Packing</h4>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              Pack items in under 5 minutes to ensure high ratings from local buyers.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-lg mb-1">🏷️</div>
            <h4 className="font-bold text-xs text-[#1E1B4B]">2. Short Display Names</h4>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              Use clean display names like &apos;Ramesh Kirana&apos; so cards look great on mobile.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-lg mb-1">💰</div>
            <h4 className="font-bold text-xs text-[#1E1B4B]">3. Daily Bank Payouts</h4>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              Verify your bank IFSC code and account holder name to enable automated NEFT.
            </p>
          </div>
        </div>
      </div>

      {/* FAQs Accordion */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-3">
        <h3 className="font-bold text-sm text-[#1E1B4B]">Frequently Asked Questions</h3>

        <div className="divide-y divide-[#F1F5F9]">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.q} className="py-3">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left text-xs font-bold text-[#1E1B4B] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <span className="text-sm font-normal text-[#94A3B8] ml-2">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <p className="text-xs text-[#64748B] mt-2 leading-relaxed pl-1">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Report a Problem */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-3">
        <h3 className="font-bold text-sm text-[#1E1B4B]">Report an Issue or Feedback</h3>
        <p className="text-xs text-[#64748B]">
          Facing an issue with stock, app performance or payouts? Let our engineering team know directly.
        </p>

        {reportSuccess && (
          <div className="p-3 rounded-xl bg-[#EDE9FE] text-[#4C1D95] text-xs font-bold">
            ✓ Thank you! Your feedback has been received. A partner executive will reach out shortly.
          </div>
        )}

        <form onSubmit={handleReportSubmit} className="space-y-3">
          <textarea
            value={reportIssue}
            onChange={(e) => setReportIssue(e.target.value)}
            rows={3}
            required
            placeholder="Describe the issue you are experiencing..."
            className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
          />

          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
          >
            Submit Report
          </button>
        </form>
      </div>
    </div>
  );
};
