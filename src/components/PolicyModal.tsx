import React, { useState } from "react";

export type PolicyTab =
  | "privacy"
  | "terms"
  | "cancellation"
  | "refund"
  | "delivery"
  | "contact";

type PolicyModalProps = {
  isOpen: boolean;
  initialTab?: PolicyTab;
  onClose: () => void;
};

export default function PolicyModal({
  isOpen,
  initialTab = "terms",
  onClose,
}: PolicyModalProps) {
  const [activeTab, setActiveTab] = useState<PolicyTab>(initialTab);

  // Sync initial tab when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-fade-in print:p-0 print:bg-white print:static">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-2xl border border-[#E4E0F5] flex flex-col relative">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E4E0F5] flex items-center justify-between bg-[#FAF9FF] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">📜</span>
            <div>
              <h2 className="text-base font-black text-[#1A1A2E] font-display">
                MohallaMart Policies & Legal Information
              </h2>
              <p className="text-[11px] text-[#7C6FA0]">
                Official hyperlocal commerce terms • Registered in Morena, MP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F0EEFF] hover:bg-[#E4E0F5] text-[#524B66] font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-4 py-2 bg-white border-b border-[#E4E0F5] overflow-x-auto text-xs font-bold no-scrollbar flex-shrink-0">
          {[
            { id: "terms", label: "Terms & Conditions", icon: "📑" },
            { id: "privacy", label: "Privacy Policy", icon: "🛡️" },
            { id: "cancellation", label: "Cancellation Policy", icon: "✕" },
            { id: "refund", label: "Refund & Returns", icon: "💰" },
            { id: "delivery", label: "Delivery Info", icon: "🛵" },
            { id: "contact", label: "Contact Us", icon: "📞" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as PolicyTab)}
              className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#5B21F5] text-white shadow-xs"
                  : "text-[#524B66] hover:bg-[#F0EEFF] hover:text-[#5B21F5]"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto text-xs text-[#334155] leading-relaxed space-y-4">
          {activeTab === "terms" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">1. Terms of Service</h3>
              <p>
                Welcome to <b>MohallaMart Technologies Pvt. Ltd.</b> By accessing our web application, placing orders, or using our hyperlocal delivery service, you agree to be bound by these Terms and Conditions.
              </p>
              <h4 className="font-bold text-[#1A1A2E] pt-2">2. Local Marketplace Model</h4>
              <p>
                MohallaMart operates as a hyperlocal technology platform connecting neighborhood customers with verified local kirana stores, dairies, bakeries, and essential merchants located in Morena and surrounding regional sectors.
              </p>
              <h4 className="font-bold text-[#1A1A2E] pt-2">3. Pricing and Availability</h4>
              <p>
                All retail prices displayed reflect local store selling rates. MohallaMart strives for transparent real-time pricing without hidden inflation. Items are subject to local merchant inventory at the time of packing.
              </p>
              <h4 className="font-bold text-[#1A1A2E] pt-2">4. User Account & Safety</h4>
              <p>
                Customers are responsible for maintaining the accuracy of their contact details, delivery addresses, and login credentials. Any misuse or fraudulent orders may result in immediate suspension.
              </p>
            </div>
          )}

          {activeTab === "privacy" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">Privacy & Data Protection Policy</h3>
              <p>
                Your privacy is paramount. MohallaMart collects only the minimum necessary information required to process and deliver your local neighborhood orders safely.
              </p>
              <h4 className="font-bold text-[#1A1A2E] pt-2">Information We Collect</h4>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>Name, contact mobile number, and email address for order verification.</li>
                <li>Delivery address (house/street/area/city) to enable dispatch.</li>
                <li>Approximate GPS location (only with your explicit permission) to showcase nearby stores.</li>
              </ul>
              <h4 className="font-bold text-[#1A1A2E] pt-2">Zero Third-Party Data Selling</h4>
              <p>
                We <b>NEVER</b> sell, lease, or distribute your personal contact information to third-party telemarketers or external advertisers.
              </p>
              <h4 className="font-bold text-[#1A1A2E] pt-2">Secure Transactions</h4>
              <p>
                All online payments are securely processed through encrypted banking channels. MohallaMart never stores sensitive CVV or card PINs on our servers.
              </p>
            </div>
          )}

          {activeTab === "cancellation" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">Order Cancellation Policy</h3>
              <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl text-[#166534]">
                <b>100% Free Cancellation:</b> You can cancel your order free of charge at any time before the merchant dispatches your package with a delivery partner.
              </div>
              <h4 className="font-bold text-[#1A1A2E] pt-2">How to Cancel:</h4>
              <p>
                1. Navigate to <b>Order Details</b> or <b>My Orders</b>.<br />
                2. Tap on <b>Cancel Order</b>.<br />
                3. Select your reason and confirm. Your order will be immediately cancelled in the database.
              </p>
              <h4 className="font-bold text-[#1A1A2E] pt-2">Post-Dispatch Policy</h4>
              <p>
                Once a delivery partner has picked up your order and is en-route, cancellation can be requested directly at your doorstep if the delivered items are damaged, expired, or incorrect.
              </p>
            </div>
          )}

          {activeTab === "refund" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">Refund & Returns Policy</h3>
              <p>
                MohallaMart guarantees fresh, genuine, and authentic products from your neighborhood merchants.
              </p>
              <div className="p-3 bg-[#FAF9FF] border border-[#EDE9FE] rounded-xl space-y-1">
                <div className="font-bold text-[#5B21F5]">24-Hour Hassle-Free Resolution:</div>
                <p>
                  If you receive damaged, expired, or missing items, report them within 24 hours of delivery via Live Chat or Phone.
                </p>
              </div>
              <h4 className="font-bold text-[#1A1A2E] pt-2">Refund Processing Times:</h4>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li><b>MohallaMart Wallet:</b> Instant (within 5 minutes).</li>
                <li><b>UPI / Net Banking:</b> 1–2 business days.</li>
                <li><b>Credit/Debit Cards:</b> 3–5 business days as per banking standards.</li>
                <li><b>Cash on Delivery:</b> Instant refund to your digital wallet or bank transfer.</li>
              </ul>
            </div>
          )}

          {activeTab === "delivery" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">Hyperlocal Delivery Information</h3>
              <p>
                MohallaMart connects you directly to stores located within a 0.5 km to 3.0 km radius in Morena, Madhya Pradesh.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <div className="p-3 rounded-xl bg-[#FAF9FF] border border-[#EDE9FE]">
                  <div className="text-lg mb-1">⚡</div>
                  <div className="font-bold text-[#1A1A2E]">Instant Express</div>
                  <div className="text-[11px] text-[#7C6FA0] mt-0.5">Delivered within 10–15 minutes from nearest neighborhood store.</div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF9FF] border border-[#EDE9FE]">
                  <div className="text-lg mb-1">⏱️</div>
                  <div className="font-bold text-[#1A1A2E]">Scheduled Slots</div>
                  <div className="text-[11px] text-[#7C6FA0] mt-0.5">Choose your convenient 2-hour window Today, Tomorrow, or Day After.</div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF9FF] border border-[#EDE9FE]">
                  <div className="text-lg mb-1">🏪</div>
                  <div className="font-bold text-[#1A1A2E]">Self Pickup</div>
                  <div className="text-[11px] text-[#7C6FA0] mt-0.5">Collect directly from shop counter with zero delivery and bag fees.</div>
                </div>
              </div>
              <h4 className="font-bold text-[#1A1A2E] pt-2">Free Delivery Threshold</h4>
              <p>
                Delivery is <b>FREE</b> on all orders above ₹199! Orders below ₹199 carry a nominal delivery partner fee of ₹40.
              </p>
            </div>
          )}

          {activeTab === "contact" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">Contact MohallaMart Support</h3>
              <p>
                We are proud to serve our local community. Reach out to our dedicated support hub in Morena anytime.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-xl border border-[#E4E0F5] bg-[#FAF9FF]">
                  <div className="font-bold text-[#1A1A2E] flex items-center gap-1.5 mb-1">
                    <span>📍</span> Registered Head Office
                  </div>
                  <p className="text-xs font-semibold text-[#1A1A2E]">395, Singhal Basti, Nai Aabadi</p>
                  <p className="text-[11px] text-[#7C6FA0]">Morena, Madhya Pradesh – 476001</p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E4E0F5] bg-[#FAF9FF]">
                  <div className="font-bold text-[#1A1A2E] flex items-center gap-1.5 mb-1">
                    <span>📞</span> Phone & WhatsApp
                  </div>
                  <p className="text-xs font-semibold text-[#5B21F5]">
                    <a href="tel:+916263266817" className="underline">+91 6263266817</a>
                  </p>
                  <p className="text-[11px] text-[#7C6FA0]">Helpline: 1800-MOHALLA (Toll Free)</p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E4E0F5] bg-[#FAF9FF]">
                  <div className="font-bold text-[#1A1A2E] flex items-center gap-1.5 mb-1">
                    <span>✉️</span> Official Email
                  </div>
                  <p className="text-xs font-semibold text-[#5B21F5]">
                    <a href="mailto:Mohallashop2026@gmail.com" className="underline">Mohallashop2026@gmail.com</a>
                  </p>
                  <p className="text-[11px] text-[#7C6FA0]">Merchant Inquiries: partner@mohallamart.com</p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E4E0F5] bg-[#FAF9FF]">
                  <div className="font-bold text-[#1A1A2E] flex items-center gap-1.5 mb-1">
                    <span>⏰</span> Operating Hours
                  </div>
                  <p className="text-xs font-semibold text-[#1A1A2E]">7:00 AM – 11:00 PM</p>
                  <p className="text-[11px] text-[#7C6FA0]">Open 7 days a week, including festivals</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer info bar */}
        <div className="px-5 py-3 bg-[#F8F6FF] border-t border-[#E4E0F5] flex items-center justify-between text-[11px] text-[#7C6FA0] flex-shrink-0">
          <span>© 2026 MohallaMart Technologies Pvt. Ltd.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold rounded-lg cursor-pointer transition-colors"
          >
            I Understand
          </button>
        </div>

      </div>
    </div>
  );
}
