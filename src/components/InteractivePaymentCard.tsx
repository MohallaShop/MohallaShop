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
      className="w-full max-w-[320px] sm:max-w-[350px] h-[195px] sm:h-[210px] mx-auto select-none"
      style={{ perspective: "1200px" }}
    >
      <div
        className="w-full h-full relative transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] shadow-2xl rounded-2xl"
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* ════════════════════════════════════════════════════════════
            FRONT FACE OF CARD (Ice-Blue Metallic from Reference)
           ════════════════════════════════════════════════════════════ */}
        <div
          className="absolute inset-0 w-full h-full rounded-2xl p-5 flex flex-col justify-between overflow-hidden border border-white/80"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            background: "linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 30%, #BAE6FD 65%, #C7D2FE 100%)",
            boxShadow: "0 14px 30px -8px rgba(30, 58, 138, 0.22), inset 0 1px 2px rgba(255, 255, 255, 0.8)",
          }}
        >
          {/* Subtle metallic diagonal sheen */}
          <div
            className="absolute inset-0 pointer-events-none rounded-2xl"
            style={{
              background:
                "linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.6) 45%, rgba(255,255,255,0.1) 60%, transparent 80%)",
            }}
          />

          {/* Top Row: Chip + Contactless + Brand */}
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2.5">
              {/* EMV Chip */}
              <div className="w-10 h-7 rounded-md bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500 p-0.5 shadow-sm flex items-center justify-center relative overflow-hidden border border-amber-600/30">
                <div className="w-full h-full border border-amber-800/30 rounded-xs flex items-center justify-around">
                  <div className="w-px h-full bg-amber-800/30" />
                  <div className="w-px h-full bg-amber-800/30" />
                </div>
              </div>

              {/* NFC Contactless Wave */}
              <svg
                className="w-5 h-5 text-slate-600/80"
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
            <div className="text-right">
              <span className="text-[11px] font-mono font-black tracking-widest text-[#1E1B4B] block">
                MohallaPay
              </span>
              <span className="text-[9px] font-extrabold text-[#5B21F5] uppercase tracking-wider">
                {brand}
              </span>
            </div>
          </div>

          {/* Middle Row: Card Number */}
          <div className="relative z-10 my-auto">
            <div className="font-mono text-base sm:text-lg font-black tracking-widest text-slate-800 drop-shadow-xs flex justify-between px-0.5">
              {formattedGroups.map((group) => (
                <span key={group.slot} className="drop-shadow-xs">{group.value}</span>
              ))}
            </div>
          </div>

          {/* Bottom Row: Holder Name + Expiry */}
          <div className="flex items-end justify-between relative z-10 text-xs">
            <div className="max-w-[70%]">
              <span className="text-[8.5px] uppercase font-extrabold text-slate-500 tracking-wider block">
                Cardholder Name
              </span>
              <span className="font-black text-slate-900 truncate block text-[11px] tracking-wide">
                {displayName}
              </span>
            </div>

            <div className="text-right">
              <span className="text-[8.5px] uppercase font-extrabold text-slate-500 tracking-wider block">
                Expires
              </span>
              <span className="font-mono font-black text-slate-900 block text-[11px]">
                {displayExpiry}
              </span>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            BACK FACE OF CARD (Silver / White Back from Reference)
           ════════════════════════════════════════════════════════════ */}
        <div
          className="absolute inset-0 w-full h-full rounded-2xl overflow-hidden border border-slate-200 flex flex-col justify-between py-4"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            background: "linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 50%, #CBD5E1 100%)",
            boxShadow: "0 14px 30px -8px rgba(15, 23, 42, 0.2), inset 0 1px 2px rgba(255, 255, 255, 0.9)",
          }}
        >
          {/* Black Magnetic Stripe */}
          <div className="w-full h-10 bg-[#0F172A] shadow-inner mt-0.5" />

          {/* Signature Panel + CVV */}
          <div className="px-5 space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-7 bg-white rounded-sm flex items-center justify-end px-2 border border-slate-300 shadow-inner">
                <span className="text-[8.5px] text-slate-400 font-mono tracking-tighter">
                  Authorized Signature
                </span>
              </div>
              <div className="w-12 h-7 bg-white rounded-sm border border-slate-300 flex items-center justify-center font-mono font-black text-xs text-[#1A1A2E] shadow-inner">
                {displayCvv}
              </div>
            </div>
            <div className="text-[8px] text-slate-500 font-bold text-right pr-1">
              CVV / CVC (3 or 4 digits)
            </div>
          </div>

          {/* Security & Regulatory footer */}
          <div className="px-5 text-[7.5px] text-slate-600 font-medium leading-tight">
            Protected with 256-bit encryption under RBI security directives.
            Never share your OTP or CVV with anyone.
          </div>
        </div>
      </div>
    </div>
  );
}
