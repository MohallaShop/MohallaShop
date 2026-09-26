import React, { useState } from "react";

export type PartnerPortalType = "merchant" | "delivery";

type PartnerPortalModalProps = {
  isOpen: boolean;
  type: PartnerPortalType;
  onClose: () => void;
  onNavigateToSellerRegistration?: () => void;
};

export default function PartnerPortalModal({
  isOpen,
  type,
  onClose,
  onNavigateToSellerRegistration,
}: PartnerPortalModalProps) {
  const [activeTab, setActiveTab] = useState<"dashboard" | "register" | "help">("dashboard");

  // Merchant mockup demo state
  const [merchantProducts, setMerchantProducts] = useState([
    { id: 1, name: "Amul Taaza Milk 500ml", inStock: true, price: 27, salesToday: 14 },
    { id: 2, name: "Aashirvaad Chakki Atta 5kg", inStock: true, price: 245, salesToday: 6 },
    { id: 3, name: "Tata Salt 1kg", inStock: true, price: 28, salesToday: 18 },
    { id: 4, name: "Fortune Sunlite Oil 1L", inStock: false, price: 145, salesToday: 2 },
  ]);

  // Delivery partner application form state
  const [applicantName, setApplicantName] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [vehicleType, setVehicleType] = useState("Bike / Motorcycle");
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  if (!isOpen) return null;

  const isMerchant = type === "merchant";

  const toggleStock = (id: number) => {
    setMerchantProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p))
    );
  };

  const handleDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setApplicationSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-hidden shadow-2xl border border-[#E4E0F5] flex flex-col relative">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E4E0F5] flex items-center justify-between bg-[#FAF9FF] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">{isMerchant ? "🏪" : "🛵"}</span>
            <div>
              <h2 className="text-base font-black text-[#1A1A2E] font-display">
                {isMerchant ? "MohallaMart Merchant Partner Portal" : "MohallaMart Delivery Partner Hub"}
              </h2>
              <p className="text-[11px] text-[#7C6FA0]">
                {isMerchant
                  ? "Manage your local store, inventory & live customer orders"
                  : "Hyperlocal delivery network • Earn ₹40+ per delivery in Morena"}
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

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-white border-b border-[#E4E0F5] text-xs font-bold flex-shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              activeTab === "dashboard"
                ? "bg-[#5B21F5] text-white shadow-xs"
                : "text-[#524B66] hover:bg-[#F0EEFF]"
            }`}
          >
            {isMerchant ? "Shop Dashboard" : "Rider Dashboard"}
          </button>

          <button
            type="button"
            onClick={() => {
              if (isMerchant && onNavigateToSellerRegistration) {
                onClose();
                onNavigateToSellerRegistration();
              } else {
                setActiveTab("register");
              }
            }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              activeTab === "register"
                ? "bg-[#5B21F5] text-white shadow-xs"
                : "text-[#524B66] hover:bg-[#F0EEFF]"
            }`}
          >
            {isMerchant ? "Become a Partner" : "Apply as Delivery Partner"}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("help")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              activeTab === "help"
                ? "bg-[#5B21F5] text-white shadow-xs"
                : "text-[#524B66] hover:bg-[#F0EEFF]"
            }`}
          >
            Partner Support & Terms
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto text-xs text-[#334155] space-y-4">
          {/* MERCHANT VIEWS */}
          {isMerchant && activeTab === "dashboard" && (
            <div className="space-y-4 animate-fade-in">
              {/* Stat Cards */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 bg-[#FAF9FF] border border-[#EDE9FE] rounded-xl text-center">
                  <span className="text-[10px] text-[#7C6FA0] block font-bold uppercase">Today's Orders</span>
                  <span className="text-lg font-black text-[#5B21F5]">24</span>
                  <span className="text-[10px] text-[#16A34A] block font-medium">+18% vs yesterday</span>
                </div>
                <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl text-center">
                  <span className="text-[10px] text-[#166534] block font-bold uppercase">Today's Revenue</span>
                  <span className="text-lg font-black text-[#166534]">₹4,820</span>
                  <span className="text-[10px] text-[#166534] block font-medium">Settled to Bank</span>
                </div>
                <div className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl text-center">
                  <span className="text-[10px] text-[#1E40AF] block font-bold uppercase">Store Status</span>
                  <span className="text-lg font-black text-[#1E40AF]">Live</span>
                  <span className="text-[10px] text-[#1E40AF] block font-medium">Verified Partner</span>
                </div>
              </div>

              {/* Quick Inventory Stock Toggle */}
              <div className="bg-white border border-[#E4E0F5] rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-xs text-[#1A1A2E] uppercase tracking-wider">
                    Quick Stock Availability (Instant On/Off)
                  </h3>
                  <span className="text-[10px] text-[#7C6FA0]">Changes sync immediately</span>
                </div>
                <div className="divide-y divide-[#F0EEFF]">
                  {merchantProducts.map((p) => (
                    <div key={p.id} className="py-2 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-[#1A1A2E]">{p.name}</div>
                        <div className="text-[10px] text-[#7C6FA0]">₹{p.price} • {p.salesToday} units sold today</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStock(p.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          p.inStock
                            ? "bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]"
                            : "bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]"
                        }`}
                      >
                        {p.inStock ? "✓ In Stock" : "✕ Out of Stock"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DELIVERY PARTNER VIEWS */}
          {!isMerchant && activeTab === "dashboard" && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 bg-[#FAF9FF] border border-[#EDE9FE] rounded-xl text-center">
                  <span className="text-[10px] text-[#7C6FA0] block font-bold uppercase">Completed Today</span>
                  <span className="text-lg font-black text-[#5B21F5]">11 Deliveries</span>
                </div>
                <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl text-center">
                  <span className="text-[10px] text-[#166534] block font-bold uppercase">Today's Payout</span>
                  <span className="text-lg font-black text-[#166534]">₹560</span>
                  <span className="text-[10px] text-[#166534] block font-medium">Daily Direct UPI</span>
                </div>
                <div className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl text-center">
                  <span className="text-[10px] text-[#1E40AF] block font-bold uppercase">Avg Delivery Time</span>
                  <span className="text-lg font-black text-[#1E40AF]">12 mins</span>
                </div>
              </div>

              <div className="p-4 bg-[#FAF9FF] border border-[#EDE9FE] rounded-xl space-y-2">
                <h3 className="font-bold text-xs text-[#1A1A2E]">Why Deliver with MohallaMart in Morena?</h3>
                <ul className="list-disc list-inside space-y-1 text-[#475569]">
                  <li><b>₹40 per order</b> base fee + peak surge bonuses.</li>
                  <li>Hyperlocal short distance trips (average delivery radius under 2 km).</li>
                  <li>Flexible working hours: choose your own shifts morning, evening, or weekend.</li>
                  <li>Daily automatic bank or UPI account settlement.</li>
                </ul>
              </div>
            </div>
          )}

          {/* APPLICATION FORM */}
          {activeTab === "register" && (
            <div className="space-y-3 animate-fade-in">
              {applicationSubmitted ? (
                <div className="p-6 text-center bg-[#DCFCE7] border border-[#16A34A]/30 rounded-2xl">
                  <div className="text-4xl mb-2">🎉</div>
                  <h3 className="font-bold text-base text-[#166534]">Application Submitted!</h3>
                  <p className="text-xs text-[#166534] mt-1">
                    Our Morena operations manager will contact you at <b>{applicantPhone || "your mobile"}</b> within 24 hours for quick ID check and onboarding kit.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleDeliverySubmit} className="space-y-3">
                  <h3 className="font-bold text-sm text-[#1A1A2E]">
                    {isMerchant ? "Register Store With MohallaMart" : "Join MohallaMart Delivery Fleet"}
                  </h3>
                  <div>
                    <label className="text-xs font-bold text-[#1A1A2E] block mb-1">Full Name *</label>
                    <input
                      required
                      placeholder="e.g. Ramesh Kumar"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E4E0F5] rounded-xl text-xs outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1A1A2E] block mb-1">Mobile Number (WhatsApp) *</label>
                    <input
                      required
                      type="tel"
                      placeholder="10-digit mobile number"
                      value={applicantPhone}
                      onChange={(e) => setApplicantPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E4E0F5] rounded-xl text-xs outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1A1A2E] block mb-1">
                      {isMerchant ? "Dukan Category" : "Vehicle Owned"}
                    </label>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E4E0F5] rounded-xl text-xs outline-none bg-white"
                    >
                      {isMerchant ? (
                        <>
                          <option value="Kirana & Grocery">Kirana & Grocery Store</option>
                          <option value="Dairy & Milk">Dairy & Milk Products</option>
                          <option value="Vegetables & Fruits">Vegetables & Fruits</option>
                          <option value="Bakery & Snacks">Bakery & Snacks</option>
                          <option value="Pooja Samagri">Pooja Samagri & Other</option>
                        </>
                      ) : (
                        <>
                          <option value="Bike / Motorcycle">Motorcycle / Bike (Petrol / Electric)</option>
                          <option value="Scooter">Scooter / Scooty</option>
                          <option value="Bicycle">Bicycle</option>
                        </>
                      )}
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold text-xs transition-colors shadow-xs cursor-pointer"
                  >
                    Submit Application →
                  </button>
                </form>
              )}
            </div>
          )}

          {/* SUPPORT & TERMS */}
          {activeTab === "help" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="font-bold text-sm text-[#1A1A2E]">Partner Code of Conduct & Support</h3>
              <p>
                MohallaMart is built to empower local retailers and independent delivery partners. We maintain transparent terms with zero lock-in contracts.
              </p>
              <div className="p-3 bg-[#FAF9FF] border border-[#EDE9FE] rounded-xl space-y-1">
                <div className="font-bold text-[#5B21F5]">Direct Partner Helpline:</div>
                <p className="text-[11px] text-[#334155]">
                  Call Morena Dispatch Control: <a href="tel:+919876543210" className="underline font-bold">+91 98765 43210</a>
                </p>
                <p className="text-[11px] text-[#334155]">
                  Email: <a href="mailto:partner@mohallamart.com" className="underline font-bold">partner@mohallamart.com</a>
                </p>
              </div>
              <h4 className="font-bold text-[#1A1A2E] pt-1">Key Principles:</h4>
              <ul className="list-disc list-inside space-y-1 text-[#475569]">
                <li>Zero commission for local shops on initial starter phase.</li>
                <li>Respectful customer interaction at doorstep.</li>
                <li>Hygienic safe bag handling for dairy and food items.</li>
                <li>Daily instant payment settlement to registered bank/UPI.</li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-[#F8F6FF] border-t border-[#E4E0F5] flex items-center justify-between text-[11px] text-[#7C6FA0] flex-shrink-0">
          <span>MohallaMart Partner Network • Morena Hub</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold rounded-lg cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
