import React, { useState } from "react";

export type PolicyTab =
  | "privacy"
  | "terms"
  | "cancellation"
  | "refund"
  | "delivery"
  | "cookie"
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
              <p className="text-[11px] text-[#5B4F7A]">
                Official hyperlocal commerce terms • Registered in Morena, MP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F0EEFF] hover:bg-[#E4E0F5] text-[#524B66] font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close policies modal"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div
          className="flex items-center gap-1 px-4 py-2 bg-white border-b border-[#E4E0F5] overflow-x-auto text-xs font-bold no-scrollbar flex-shrink-0"
          role="tablist"
          aria-label="Policy sections"
        >
          {[
            { id: "terms", label: "Terms & Conditions", icon: "📑" },
            { id: "privacy", label: "Privacy Policy", icon: "🛡️" },
            { id: "cookie", label: "Cookie Policy", icon: "🍪" },
            { id: "cancellation", label: "Cancellation Policy", icon: "✕" },
            { id: "refund", label: "Refund & Returns", icon: "💰" },
            { id: "delivery", label: "Delivery Info", icon: "🛵" },
            { id: "contact", label: "Contact Us", icon: "📞" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`policy-panel-${tab.id}`}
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
        <div className="p-5 sm:p-6 overflow-y-auto text-xs text-[#334155] leading-relaxed space-y-4" role="tabpanel">

          {/* ═══════════════════════ TERMS & CONDITIONS ═══════════════════════ */}
          {activeTab === "terms" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">Terms of Service</h3>
              <p className="text-[10px] text-[#5B4F7A]">Last updated: 26 September 2026</p>
              <p>
                Welcome to <b>MohallaMart Technologies Pvt. Ltd.</b> ("MohallaMart", "we", "us", or "our"). By accessing our web application, placing orders, or using our hyperlocal delivery service, you agree to be bound by these Terms and Conditions ("Terms"). If you do not agree, please do not use our platform.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">1. About MohallaMart</h4>
              <p>
                MohallaMart operates as a hyperlocal technology platform connecting neighbourhood customers with verified local kirana stores, dairies, bakeries, and essential merchants located in Morena and surrounding regional sectors. We act as an intermediary facilitator and are not the direct seller of goods listed by merchants on our platform.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">2. Eligibility</h4>
              <p>
                You must be at least 18 years of age to use MohallaMart. By using our services, you represent and warrant that you are of legal age. Minors may use the platform only under the supervision of a parent or legal guardian.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">3. Pricing & Availability</h4>
              <p>
                All retail prices displayed reflect local store selling rates. MohallaMart strives for transparent real-time pricing. Items are subject to local merchant inventory at the time of packing. We do not guarantee the availability of any listed product.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">4. User Account & Safety</h4>
              <p>
                Customers are responsible for maintaining the accuracy of their contact details, delivery addresses, and login credentials. You agree not to share your account credentials. Any misuse or fraudulent orders may result in immediate suspension.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">5. Intellectual Property</h4>
              <p>
                All content, logos, branding, text, graphics, UI design, and software on MohallaMart are the property of MohallaMart Technologies Pvt. Ltd. or its licensors and are protected under applicable intellectual property laws. You may not reproduce, distribute, or create derivative works without our prior written consent.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">6. Limitation of Liability</h4>
              <p>
                MohallaMart acts as a technology platform and marketplace facilitator. To the maximum extent permitted by law, we shall not be liable for: (a) the quality, safety, or legality of products sold by merchants; (b) delays caused by external factors such as weather, traffic, or merchant-side issues; (c) any indirect, incidental, or consequential damages arising from the use of our platform.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">7. Governing Law & Dispute Resolution</h4>
              <p>
                These Terms are governed by and construed in accordance with the laws of India. Any disputes arising from these Terms shall be subject to the exclusive jurisdiction of the courts in Morena, Madhya Pradesh, India. We encourage users to first contact our Grievance Officer (see Contact Us) for amicable resolution before pursuing legal remedies.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">8. Modifications</h4>
              <p>
                MohallaMart reserves the right to modify these Terms at any time. Material changes will be communicated via the platform or email. Continued use of MohallaMart after changes constitutes acceptance of the updated Terms.
              </p>
            </div>
          )}

          {/* ═══════════════════════ PRIVACY POLICY ═══════════════════════ */}
          {activeTab === "privacy" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">Privacy & Data Protection Policy</h3>
              <p className="text-[10px] text-[#5B4F7A]">Last updated: 26 September 2026 • Compliant with India's Digital Personal Data Protection Act, 2023 (DPDP Act)</p>
              <p>
                Your privacy is paramount. This Privacy Policy explains how MohallaMart Technologies Pvt. Ltd. ("Data Fiduciary" under the DPDP Act) collects, uses, stores, and protects your personal data.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">1. Information We Collect</h4>
              <p>We collect only the minimum necessary data required to process and deliver your orders:</p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li><b>Identity Data:</b> Name, email address, mobile number: for account creation and order verification.</li>
                <li><b>Delivery Data:</b> House number, street, area, city, PIN code: to enable accurate dispatch.</li>
                <li><b>Location Data:</b> Approximate GPS coordinates (only with your explicit permission): to show nearby stores.</li>
                <li><b>Order Data:</b> Purchase history, payment method (type only, not card numbers): to process orders and refunds.</li>
              </ul>
              <p className="mt-1"><b>We do NOT collect:</b> Aadhaar number, PAN number, biometric data, caste, religion, political opinion, sexual orientation, or any sensitive personal data beyond what is strictly necessary for our services.</p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">2. Legal Basis for Processing (DPDP Act)</h4>
              <p>
                We process your personal data based on your <b>informed consent</b> provided at the time of registration or order placement. You may withdraw consent at any time (see Section 5 below). Withdrawal of consent will not affect the lawfulness of processing done prior to withdrawal.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">3. How We Use Your Data</h4>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>To create and manage your MohallaMart account.</li>
                <li>To process, fulfil, and deliver your orders.</li>
                <li>To communicate order status updates via email or SMS.</li>
                <li>To process refunds and handle customer support inquiries.</li>
                <li>To improve our platform's performance and user experience.</li>
              </ul>

              <h4 className="font-bold text-[#1A1A2E] pt-2">4. Third-Party Services</h4>
              <p>We use the following third-party services, each with their own privacy policies:</p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li><b>Supabase:</b> for authentication and secure database storage.</li>
                <li><b>OpenStreetMap / Leaflet:</b> for map display (does not collect personal data).</li>
                <li><b>Google Fonts:</b> for typography (no cookies set, only font files are loaded).</li>
              </ul>
              <p className="mt-1">We <b>NEVER</b> sell, lease, or distribute your personal information to third-party telemarketers, advertisers, or data brokers.</p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">5. Your Rights as a Data Principal (DPDP Act, 2023)</h4>
              <p>Under India's DPDP Act, you have the following rights:</p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li><b>Right to Access:</b> Request a summary of your personal data processed by us.</li>
                <li><b>Right to Correction:</b> Request correction of inaccurate or incomplete personal data.</li>
                <li><b>Right to Erasure:</b> Request deletion of your personal data, subject to legal retention requirements.</li>
                <li><b>Right to Withdraw Consent:</b> Withdraw your consent at any time by contacting our Grievance Officer.</li>
                <li><b>Right to Grievance Redressal:</b> File a complaint with our Grievance Officer (details below).</li>
                <li><b>Right to Nominate:</b> Nominate another person to exercise your rights in case of death or incapacity.</li>
              </ul>

              <h4 className="font-bold text-[#1A1A2E] pt-2">6. Data Retention</h4>
              <p>
                We retain your personal data only for as long as necessary to fulfil the purposes for which it was collected (typically for the duration of your account plus 3 years for legal and accounting obligations). After this period, data is securely deleted or anonymised.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">7. Data Security</h4>
              <p>
                All online payments are securely processed through encrypted banking channels. MohallaMart never stores sensitive CVV or card PINs on our servers. We implement appropriate technical and organisational measures to protect your data against unauthorised access, loss, or alteration.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">8. Children's Data</h4>
              <p>
                MohallaMart is not intended for users under 18 years of age. We do not knowingly collect personal data from minors without verifiable parental consent.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">9. Grievance Officer</h4>
              <div className="p-3 bg-[#FAF9FF] border border-[#EDE9FE] rounded-xl">
                <p><b>Name:</b> Bhanu Pratap Jonwar</p>
                <p><b>Designation:</b> Grievance Officer & Data Protection Officer</p>
                <p><b>Email:</b> <a href="mailto:Mohallashop2026@gmail.com" className="text-[#5B21F5] underline">Mohallashop2026@gmail.com</a></p>
                <p><b>Phone:</b> <a href="tel:+916263266817" className="text-[#5B21F5] underline">+91 6263266817</a></p>
                <p><b>Address:</b> 395, Singhal Basti, Nai Aabadi, Morena, MP - 476001</p>
                <p className="text-[10px] text-[#5B4F7A] mt-1">Response time: Within 72 hours of receiving your complaint.</p>
              </div>
            </div>
          )}

          {/* ═══════════════════════ COOKIE POLICY ═══════════════════════ */}
          {activeTab === "cookie" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">Cookie & Storage Policy</h3>
              <p className="text-[10px] text-[#5B4F7A]">Last updated: 26 September 2026</p>
              <p>
                This policy explains how MohallaMart uses cookies and similar browser storage technologies when you visit our platform.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">1. Do We Use Cookies?</h4>
              <p>
                MohallaMart does <b>not</b> set any tracking cookies, advertising cookies, or third-party analytics cookies. We do not use Google Analytics, Facebook Pixel, or any other external tracking tools.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">2. What We Use Instead: Local Storage</h4>
              <p>
                We use your browser's <b>localStorage</b> and <b>sessionStorage</b> (collectively, "browser storage") for essential functionality only. These are not cookies: they are not sent to any server with each request.
              </p>

              <h4 className="font-bold text-[#1A1A2E] pt-2">3. What We Store</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E4E0F5]">
                      <th className="py-2 pr-3 font-bold text-[#1A1A2E]">Storage Key</th>
                      <th className="py-2 pr-3 font-bold text-[#1A1A2E]">Purpose</th>
                      <th className="py-2 font-bold text-[#1A1A2E]">Type</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EEFF]">
                    <tr><td className="py-1.5 pr-3 font-mono text-[10px]">mohallamart.auth.session</td><td className="py-1.5 pr-3">Keep you logged in</td><td className="py-1.5">Essential</td></tr>
                    <tr><td className="py-1.5 pr-3 font-mono text-[10px]">mohallamart.cart</td><td className="py-1.5 pr-3">Remember your cart items</td><td className="py-1.5">Essential</td></tr>
                    <tr><td className="py-1.5 pr-3 font-mono text-[10px]">mohallamart.session_id</td><td className="py-1.5 pr-3">Anonymous session for guest cart</td><td className="py-1.5">Essential</td></tr>
                    <tr><td className="py-1.5 pr-3 font-mono text-[10px]">mohallamart.view</td><td className="py-1.5 pr-3">Remember your last visited page</td><td className="py-1.5">Functional</td></tr>
                    <tr><td className="py-1.5 pr-3 font-mono text-[10px]">mohallamart_cookie_consent</td><td className="py-1.5 pr-3">Remember your cookie preference</td><td className="py-1.5">Essential</td></tr>
                    <tr><td className="py-1.5 pr-3 font-mono text-[10px]">mohallamart_saved_addresses</td><td className="py-1.5 pr-3">Cache your delivery addresses</td><td className="py-1.5">Functional</td></tr>
                  </tbody>
                </table>
              </div>

              <h4 className="font-bold text-[#1A1A2E] pt-2">4. Third-Party Resources</h4>
              <p>We load the following external resources that may set their own cookies:</p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li><b>Google Fonts:</b> font files only (no tracking cookies are set by the Google Fonts CSS API).</li>
                <li><b>OpenStreetMap tiles:</b> map images for delivery location (no user tracking).</li>
                <li><b>Supabase:</b> authentication service (session management only).</li>
              </ul>

              <h4 className="font-bold text-[#1A1A2E] pt-2">5. How to Clear Browser Storage</h4>
              <p>
                You can clear all MohallaMart data by clearing your browser's site data:
              </p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li><b>Chrome:</b> Settings → Privacy → Clear Browsing Data → Cookies and other site data</li>
                <li><b>Firefox:</b> Settings → Privacy → Clear Data → Cookies and Site Data</li>
                <li><b>Mobile:</b> Browser Settings → Site Data → Clear for MohallaMart</li>
              </ul>
              <p className="mt-1 text-[10px] text-[#5B4F7A]">
                Note: Clearing browser data will log you out and clear your saved cart.
              </p>
            </div>
          )}

          {/* ═══════════════════════ CANCELLATION POLICY ═══════════════════════ */}
          {activeTab === "cancellation" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">Order Cancellation Policy</h3>
              <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl text-[#166534]">
                <b>Free Cancellation:</b> You can cancel your order free of charge at any time before the merchant dispatches your package with a delivery partner.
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

          {/* ═══════════════════════ REFUND & RETURNS ═══════════════════════ */}
          {activeTab === "refund" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">Refund & Returns Policy</h3>
              <p>
                MohallaMart strives to ensure fresh and authentic products from your neighbourhood merchants. However, in case of any issues, here is our refund process:
              </p>
              <div className="p-3 bg-[#FAF9FF] border border-[#EDE9FE] rounded-xl space-y-1">
                <div className="font-bold text-[#5B21F5]">24-Hour Resolution Window:</div>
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
              <h4 className="font-bold text-[#1A1A2E] pt-2">Non-Refundable Items:</h4>
              <p>
                Perishable goods that have been consumed or tampered with after delivery, and products returned beyond the 24-hour window, may not be eligible for refund at our discretion.
              </p>
            </div>
          )}

          {/* ═══════════════════════ DELIVERY INFO ═══════════════════════ */}
          {activeTab === "delivery" && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-sm font-black text-[#1A1A2E]">Hyperlocal Delivery Information</h3>
              <p>
                MohallaMart connects you directly to stores located within a 0.5 km to 3.0 km radius in Morena, Madhya Pradesh.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <div className="p-3 rounded-xl bg-[#FAF9FF] border border-[#EDE9FE]">
                  <div className="w-6 h-6 mb-1.5 flex items-center justify-center text-[#16A34A]">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-5 h-5">
                      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div className="font-bold text-[#1A1A2E]">Express Delivery</div>
                  <div className="text-[11px] text-[#5B4F7A] mt-0.5">Typically delivered within 15-30 minutes from nearest neighbourhood store.</div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF9FF] border border-[#EDE9FE]">
                  <div className="w-6 h-6 mb-1.5 flex items-center justify-center text-[#2563EB]">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <div className="font-bold text-[#1A1A2E]">Scheduled Slots</div>
                  <div className="text-[11px] text-[#5B4F7A] mt-0.5">Choose your convenient 2-hour window Today, Tomorrow, or Day After.</div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF9FF] border border-[#EDE9FE]">
                  <div className="w-6 h-6 mb-1.5 flex items-center justify-center text-[#D97706]">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                  </div>
                  <div className="font-bold text-[#1A1A2E]">Self Pickup</div>
                  <div className="text-[11px] text-[#5B4F7A] mt-0.5">Collect directly from shop counter with zero delivery and bag fees.</div>
                </div>
              </div>
              <h4 className="font-bold text-[#1A1A2E] pt-2">Free Delivery Threshold</h4>
              <p>
                Delivery is <b>FREE</b> on all orders above ₹199! Orders below ₹199 carry a nominal delivery partner fee of ₹40.
              </p>
              <p className="text-[10px] text-[#5B4F7A]">
                Delivery times are estimates and may vary based on merchant preparation time, order volume, weather, and traffic conditions.
              </p>
            </div>
          )}

          {/* ═══════════════════════ CONTACT US ═══════════════════════ */}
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
                  <p className="text-xs font-semibold text-[#1A1A2E]">MohallaMart Technologies Pvt. Ltd.</p>
                  <p className="text-xs font-semibold text-[#1A1A2E]">395, Singhal Basti, Nai Aabadi</p>
                  <p className="text-[11px] text-[#5B4F7A]">Morena, Madhya Pradesh – 476001</p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E4E0F5] bg-[#FAF9FF]">
                  <div className="font-bold text-[#1A1A2E] flex items-center gap-1.5 mb-1">
                    <span>📞</span> Phone & WhatsApp
                  </div>
                  <p className="text-xs font-semibold text-[#5B21F5]">
                    <a href="tel:+916263266817" className="underline">+91 6263266817</a>
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E4E0F5] bg-[#FAF9FF]">
                  <div className="font-bold text-[#1A1A2E] flex items-center gap-1.5 mb-1">
                    <span>✉️</span> Official Email
                  </div>
                  <p className="text-xs font-semibold text-[#5B21F5]">
                    <a href="mailto:Mohallashop2026@gmail.com" className="underline">Mohallashop2026@gmail.com</a>
                  </p>
                  <p className="text-[11px] text-[#5B4F7A]">Merchant Inquiries: partner@mohallamart.com</p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E4E0F5] bg-[#FAF9FF]">
                  <div className="font-bold text-[#1A1A2E] flex items-center gap-1.5 mb-1">
                    <span>⏰</span> Operating Hours
                  </div>
                  <p className="text-xs font-semibold text-[#1A1A2E]">7:00 AM – 11:00 PM</p>
                  <p className="text-[11px] text-[#5B4F7A]">Open 7 days a week, including festivals</p>
                </div>
              </div>

              {/* Grievance Officer */}
              <div className="mt-3 p-3.5 rounded-xl border-2 border-[#EDE9FE] bg-[#FAF9FF]">
                <h4 className="font-bold text-[#1A1A2E] flex items-center gap-1.5 mb-2">
                  <span>⚖️</span> Grievance Officer (IT Act & DPDP Act)
                </h4>
                <p className="text-xs"><b>Name:</b> Bhanu Pratap Jonwar</p>
                <p className="text-xs"><b>Email:</b> <a href="mailto:Mohallashop2026@gmail.com" className="text-[#5B21F5] underline">Mohallashop2026@gmail.com</a></p>
                <p className="text-xs"><b>Phone:</b> <a href="tel:+916263266817" className="text-[#5B21F5] underline">+91 6263266817</a></p>
                <p className="text-[10px] text-[#5B4F7A] mt-1">
                  As required under the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 and the Digital Personal Data Protection Act, 2023.
                  Complaints will be acknowledged within 24 hours and resolved within 15 working days.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer info bar */}
        <div className="px-5 py-3 bg-[#F8F6FF] border-t border-[#E4E0F5] flex items-center justify-between text-[11px] text-[#5B4F7A] flex-shrink-0">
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
