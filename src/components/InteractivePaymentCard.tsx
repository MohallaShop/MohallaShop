import React from "react";

export interface InteractivePaymentCardProps {
  cardNumber: string;
  cardHolder: string;
  cardExpiry: string;
  cardCvv: string;
  isFlipped: boolean;
}

export default function InteractivePaymentCard({
  cardNumber,
  cardHolder,
  cardExpiry,
  cardCvv,
  isFlipped,
}: InteractivePaymentCardProps) {
  // Detect card brand from first digit
  const firstDigit = cardNumber.replace(/\s/g, "").charAt(0);
  const brand = (() => {
    if (firstDigit === "4") return "VISA";
    if (firstDigit === "5") return "Mastercard";
    if (firstDigit === "6") return "RuPay";
    return "RuPay / Visa";
  })();

  // Format card number with bullet placeholders and stable slot identifiers
  const cleanNumber = cardNumber.replace(/\s/g, "");
  const formattedGroups = [0, 4, 8, 12].map((start, slotIndex) => {
    const chunk = cleanNumber.slice(start, start + 4);
    const value = chunk.length === 4 ? chunk : chunk.length > 0 ? chunk.padEnd(4, "•") : "••••";
    return {
      slot: `card-chunk-pos-${slotIndex}`,
      value,
    };
  });

  const displayName = cardHolder.trim() || "CARDHOLDER NAME";
  const displayExpiry = cardExpiry || "MM/YY";
  const displayCvv = cardCvv ? "•".repeat(cardCvv.length) : "•••";

  return (
    <div
      className="interactivepaymentcard__container-001"
      style={{ perspective: "1200px" }}
    >
      <div
        className="interactivepaymentcard__container-002"
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* 
            FRONT FACE OF CARD (Ice-Blue Metallic from Reference)
           */}
        <div
          className="interactivepaymentcard__positioned-layer-001"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            background: "linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 30%, #BAE6FD 65%, #C7D2FE 100%)",
            boxShadow: "0 14px 30px -8px rgba(30, 58, 138, 0.22), inset 0 1px 2px rgba(255, 255, 255, 0.8)",
          }}
        >
          {/* Subtle metallic diagonal sheen */}
          <div
            className="interactivepaymentcard__positioned-layer-002"
            style={{
              background:
                "linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.6) 45%, rgba(255,255,255,0.1) 60%, transparent 80%)",
            }}
          />

          {/* Top Row: Chip + Contactless + Brand */}
          <div className="interactivepaymentcard__layout-001">
            <div className="interactivepaymentcard__layout-002">
              {/* EMV Chip */}
              <div className="interactivepaymentcard__layout-003">
                <div className="interactivepaymentcard__layout-004">
                  <div className="interactivepaymentcard__container-003" />
                  <div className="interactivepaymentcard__container-003" />
                </div>
              </div>

              {/* NFC Contactless Wave */}
              <svg
                className="interactivepaymentcard__icon-001"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <path d="M8.5 16.5a5 5 0 0 1 0-9" />
                <path d="M12 19a8.5 8.5 0 0 0 0-14" />
                <path d="M15.5 21.5a12 12 0 0 0 0-19" />
              </svg>
            </div>

            {/* MohallaPay / Network brand */}
            <div className="interactivepaymentcard__container-004">
              <span className="interactivepaymentcard__text-001">
                MohallaPay
              </span>
              <span className="interactivepaymentcard__text-002">
                {brand}
              </span>
            </div>
          </div>

          {/* Middle Row: Card Number */}
          <div className="interactivepaymentcard__container-005">
            <div className="interactivepaymentcard__layout-005">
              {formattedGroups.map((group) => (
                <span key={group.slot} className="interactivepaymentcard__text-003">{group.value}</span>
              ))}
            </div>
          </div>

          {/* Bottom Row: Holder Name + Expiry */}
          <div className="interactivepaymentcard__layout-006">
            <div className="interactivepaymentcard__container-006">
              <span className="interactivepaymentcard__text-004">
                Cardholder Name
              </span>
              <span className="interactivepaymentcard__text-005">
                {displayName}
              </span>
            </div>

            <div className="interactivepaymentcard__container-004">
              <span className="interactivepaymentcard__text-004">
                Expires
              </span>
              <span className="interactivepaymentcard__text-006">
                {displayExpiry}
              </span>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            BACK FACE OF CARD (Silver / White Back from Reference)
           ════════════════════════════════════════════════════════════ */}
        <div
          className="interactivepaymentcard__positioned-layer-003"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            background: "linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 50%, #CBD5E1 100%)",
            boxShadow: "0 14px 30px -8px rgba(15, 23, 42, 0.2), inset 0 1px 2px rgba(255, 255, 255, 0.9)",
          }}
        >
          {/* Black Magnetic Stripe */}
          <div className="interactivepaymentcard__container-007" />

          {/* Signature Panel + CVV */}
          <div className="interactivepaymentcard__container-008">
            <div className="interactivepaymentcard__layout-007">
              <div className="interactivepaymentcard__card-001">
                <span className="interactivepaymentcard__text-007">
                  Authorized Signature
                </span>
              </div>
              <div className="interactivepaymentcard__card-002">
                {displayCvv}
              </div>
            </div>
            <div className="interactivepaymentcard__container-009">
              CVV / CVC (3 or 4 digits)
            </div>
          </div>

          {/* Security & Regulatory footer */}
          <div className="interactivepaymentcard__container-010">
            Protected with 256-bit encryption under RBI security directives.
            Never share your OTP or CVV with anyone.
          </div>
        </div>
      </div>
    </div>
  );
}
