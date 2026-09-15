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

  // Format card number with bullet placeholders
  const cleanNumber = cardNumber.replace(/\s/g, "");
  const formattedGroups = [0, 4, 8, 12].map((start) => {
    const chunk = cleanNumber.slice(start, start + 4);
    if (chunk.length === 4) return chunk;
    if (chunk.length > 0) return chunk.padEnd(4, "•");
    return "••••";
  });

  const displayName = cardHolder.trim() || "CARDHOLDER NAME";
  const displayExpiry = cardExpiry || "MM/YY";
  const displayCvv = cardCvv ? "•".repeat(cardCvv.length) : "•••";

  return (
    <div className="w-full max-w-[320px] sm:max-w-[340px] h-[190px] sm:h-[200px] mx-auto select-none perspective-[1000px]">
      <div
        className="w-full h-full relative transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* ════════════════════════════════════════════════════════════
            FRONT FACE OF CARD
           ════════════════════════════════════════════════════════════ */}
        <div
          className="absolute inset-0 w-full h-full rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl text-white overflow-hidden border border-white/20"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            background: "linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4338CA 100%)",
          }}
        >
          {/* Subtle metallic reflection lines */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/15 pointer-events-none rounded-2xl" />

          {/* Top Row: Chip + Contactless + Brand */}
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2">
              {/* EMV Chip */}
              <div className="w-10 h-7 rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 p-0.5 shadow-md flex items-center justify-center relative overflow-hidden">
                <div className="w-full h-full border border-amber-800/40 rounded-sm flex items-center justify-around">
                  <div className="w-px h-full bg-amber-800/40" />
                  <div className="w-px h-full bg-amber-800/40" />
                </div>
              </div>

              {/* NFC Contactless Wave */}
              <svg
                className="w-5 h-5 text-white/70"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M8.5 16.5a5 5 0 0 1 0-9" />
                <path d="M12 19a8.5 8.5 0 0 0 0-14" />
                <path d="M15.5 21.5a12 12 0 0 0 0-19" />
              </svg>
            </div>

            {/* MohallaPay / Network brand */}
            <div className="text-right">
              <span className="text-[11px] font-mono font-bold tracking-widest text-amber-300 block">
                MohallaPay
              </span>
              <span className="text-[9px] font-bold text-white/80 uppercase tracking-wider">
                {brand}
              </span>
            </div>
          </div>

          {/* Middle Row: Card Number */}
          <div className="relative z-10 my-auto">
            <div className="font-mono text-base sm:text-lg font-bold tracking-widest text-white drop-shadow-md flex justify-between px-1">
              {formattedGroups.map((group, idx) => (
                <span key={idx}>{group}</span>
              ))}
            </div>
          </div>

          {/* Bottom Row: Holder Name + Expiry */}
          <div className="flex items-end justify-between relative z-10 text-xs">
            <div className="max-w-[70%]">
              <span className="text-[8.5px] uppercase font-bold text-white/60 tracking-wider block">
                Cardholder Name
              </span>
              <span className="font-semibold text-white truncate block text-[11px] tracking-wide">
                {displayName}
              </span>
            </div>

            <div className="text-right">
              <span className="text-[8.5px] uppercase font-bold text-white/60 tracking-wider block">
                Expires
              </span>
              <span className="font-mono font-semibold text-white block text-[11px]">
                {displayExpiry}
              </span>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            BACK FACE OF CARD (FLIPPED 180 DEG)
           ════════════════════════════════════════════════════════════ */}
        <div
          className="absolute inset-0 w-full h-full rounded-2xl shadow-xl text-white overflow-hidden border border-white/20 flex flex-col justify-between py-4"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            background: "linear-gradient(135deg, #0F172A 0%, #1E1B4B 60%, #312E81 100%)",
          }}
        >
          {/* Black Magnetic Stripe */}
          <div className="w-full h-10 bg-[#0A0A10] shadow-inner mt-1" />

          {/* Signature Panel + CVV */}
          <div className="px-5 space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-7 bg-white/90 rounded-sm flex items-center justify-end px-2 shadow-inner">
                <span className="text-[9px] text-slate-500 font-mono tracking-tighter">
                  Authorized Signature
                </span>
              </div>
              <div className="w-12 h-7 bg-white rounded-sm border border-slate-300 flex items-center justify-center font-mono font-black text-xs text-[#1A1A2E] shadow-inner">
                {displayCvv}
              </div>
            </div>
            <div className="text-[8px] text-white/50 text-right pr-1">
              CVV / CVC (3 or 4 digits)
            </div>
          </div>

          {/* Security & Regulatory footer */}
          <div className="px-5 text-[7.5px] text-white/60 leading-tight">
            This card is protected with 256-bit encryption under RBI security directives.
            Never share your OTP or CVV with anyone.
          </div>
        </div>
      </div>
    </div>
  );
}
