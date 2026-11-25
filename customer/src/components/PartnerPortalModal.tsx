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
    <div className="partnerportalmodal__overlay-001 animate-fade-in">
      <div className="partnerportalmodal__card-001">

        {/* Header */}
        <div className="partnerportalmodal__layout-001">
          <div className="partnerportalmodal__layout-002">
            <span className="partnerportalmodal__text-001">{isMerchant ? "🏪" : "🛵"}</span>
            <div>
              <h2 className="partnerportalmodal__heading-001">
                {isMerchant ? "MohallShop Merchant Partner Portal" : "MohallShop Delivery Partner Hub"}
              </h2>
              <p className="partnerportalmodal__copy-001">
                {isMerchant
                  ? "Manage your local store, inventory & live customer orders"
                  : "Hyperlocal delivery network • Earn ₹40+ per delivery in Morena"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="partnerportalmodal__action-button-001"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="partnerportalmodal__layout-003">
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className={`partnerportalmodal__action-button-002 ${activeTab === "dashboard"
                ? "partnerportalmodal__action-button-003"
                : "partnerportalmodal__action-button-004"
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
            className={`partnerportalmodal__action-button-002 ${activeTab === "register"
                ? "partnerportalmodal__action-button-003"
                : "partnerportalmodal__action-button-004"
              }`}
          >
            {isMerchant ? "Become a Partner" : "Apply as Delivery Partner"}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("help")}
            className={`partnerportalmodal__action-button-002 ${activeTab === "help"
                ? "partnerportalmodal__action-button-003"
                : "partnerportalmodal__action-button-004"
              }`}
          >
            Partner Support & Terms
          </button>
        </div>

        {/* Content Body */}
        <div className="partnerportalmodal__container-001">
          {/* MERCHANT VIEWS */}
          {isMerchant && activeTab === "dashboard" && (
            <div className="partnerportalmodal__container-002 animate-fade-in">
              {/* Stat Cards */}
              <div className="partnerportalmodal__grid-001">
                <div className="partnerportalmodal__container-003">
                  <span className="partnerportalmodal__text-002">Today's Orders</span>
                  <span className="partnerportalmodal__text-003">24</span>
                  <span className="partnerportalmodal__text-004">+18% vs yesterday</span>
                </div>
                <div className="partnerportalmodal__container-004">
                  <span className="partnerportalmodal__text-005">Today's Revenue</span>
                  <span className="partnerportalmodal__text-006">₹4,820</span>
                  <span className="partnerportalmodal__text-007">Settled to Bank</span>
                </div>
                <div className="partnerportalmodal__container-005">
                  <span className="partnerportalmodal__text-008">Store Status</span>
                  <span className="partnerportalmodal__text-009">Live</span>
                  <span className="partnerportalmodal__text-010">Verified Partner</span>
                </div>
              </div>

              {/* Quick Inventory Stock Toggle */}
              <div className="partnerportalmodal__card-002">
                <div className="partnerportalmodal__layout-004">
                  <h3 className="partnerportalmodal__heading-002">
                    Quick Stock Availability (Instant On/Off)
                  </h3>
                  <span className="partnerportalmodal__text-011">Changes sync immediately</span>
                </div>
                <div className="partnerportalmodal__container-006">
                  {merchantProducts.map((p) => (
                    <div key={p.id} className="partnerportalmodal__layout-005">
                      <div>
                        <div className="partnerportalmodal__container-007">{p.name}</div>
                        <div className="partnerportalmodal__container-008">₹{p.price} • {p.salesToday} units sold today</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStock(p.id)}
                        className={`partnerportalmodal__action-button-005 ${p.inStock
                            ? "partnerportalmodal__action-button-006"
                            : "partnerportalmodal__action-button-007"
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
            <div className="partnerportalmodal__container-002 animate-fade-in">
              <div className="partnerportalmodal__grid-001">
                <div className="partnerportalmodal__container-003">
                  <span className="partnerportalmodal__text-002">Completed Today</span>
                  <span className="partnerportalmodal__text-003">11 Deliveries</span>
                </div>
                <div className="partnerportalmodal__container-004">
                  <span className="partnerportalmodal__text-005">Today's Payout</span>
                  <span className="partnerportalmodal__text-006">₹560</span>
                  <span className="partnerportalmodal__text-007">Daily Direct UPI</span>
                </div>
                <div className="partnerportalmodal__container-005">
                  <span className="partnerportalmodal__text-008">Avg Delivery Time</span>
                  <span className="partnerportalmodal__text-009">12 mins</span>
                </div>
              </div>

              <div className="partnerportalmodal__container-009">
                <h3 className="partnerportalmodal__heading-003">Why Deliver with MohallShop in Morena?</h3>
                <ul className="partnerportalmodal__ul-001">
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
            <div className="partnerportalmodal__container-010 animate-fade-in">
              {applicationSubmitted ? (
                <div className="partnerportalmodal__container-011">
                  <div className="partnerportalmodal__container-012">🎉</div>
                  <h3 className="partnerportalmodal__heading-004">Application Submitted!</h3>
                  <p className="partnerportalmodal__copy-002">
                    Our Morena operations manager will contact you at <b>{applicantPhone || "your mobile"}</b> within 24 hours for quick ID check and onboarding kit.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleDeliverySubmit} className="partnerportalmodal__form-001">
                  <h3 className="partnerportalmodal__heading-005">
                    {isMerchant ? "Register Store With MohallShop" : "Join MohallShop Delivery Fleet"}
                  </h3>
                  <div>
                    <label className="partnerportalmodal__field-label-001">Full Name *</label>
                    <input
                      required
                      placeholder="e.g. Ramesh Kumar"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      className="partnerportalmodal__form-field-001"
                    />
                  </div>
                  <div>
                    <label className="partnerportalmodal__field-label-001">Mobile Number (WhatsApp) *</label>
                    <input
                      required
                      type="tel"
                      placeholder="10-digit mobile number"
                      value={applicantPhone}
                      onChange={(e) => setApplicantPhone(e.target.value)}
                      className="partnerportalmodal__form-field-001"
                    />
                  </div>
                  <div>
                    <label className="partnerportalmodal__field-label-001">
                      {isMerchant ? "Store Category" : "Vehicle Owned"}
                    </label>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="partnerportalmodal__form-field-002"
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
                    className="partnerportalmodal__action-button-008"
                  >
                    Submit Application →
                  </button>
                </form>
              )}
            </div>
          )}

          {/* SUPPORT & TERMS */}
          {activeTab === "help" && (
            <div className="partnerportalmodal__container-010 animate-fade-in">
              <h3 className="partnerportalmodal__heading-005">Partner Code of Conduct & Support</h3>
              <p>
                MohallShop is built to empower local retailers and independent delivery partners. We maintain transparent terms with zero lock-in contracts.
              </p>
              <div className="partnerportalmodal__container-013">
                <div className="partnerportalmodal__container-014">Direct Partner Helpline:</div>
                <p className="partnerportalmodal__copy-003">
                  Call Morena Dispatch Control: <a href="tel:+919876543210" className="partnerportalmodal__a-001">+91 98765 43210</a>
                </p>
                <p className="partnerportalmodal__copy-003">
                  Email: <a href="mailto:partner@MohallShop.com" className="partnerportalmodal__a-001">partner@MohallShop.com</a>
                </p>
              </div>
              <h4 className="partnerportalmodal__heading-006">Key Principles:</h4>
              <ul className="partnerportalmodal__ul-001">
                <li>Zero commission for local shops on initial starter phase.</li>
                <li>Respectful customer interaction at doorstep.</li>
                <li>Hygienic safe bag handling for dairy and food items.</li>
                <li>Daily instant payment settlement to registered bank/UPI.</li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="partnerportalmodal__layout-006">
          <span>MohallShop Partner Network • Morena Hub</span>
          <button
            type="button"
            onClick={onClose}
            className="partnerportalmodal__action-button-009"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
