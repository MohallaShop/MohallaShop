import React, { useState, useEffect } from "react";

interface PageLoadingScreenProps {
  message?: string;
  subMessage?: string;
}

const DEFAULT_TIPS = [
  "Connecting to nearest Mohalla stores...",
  "Fetching fresh vegetables & daily essentials...",
  "Checking instant 10–15 min delivery routes...",
  "Securing checkout & payment channels...",
  "Preparing fresh groceries for your neighbourhood...",
];

export default function PageLoadingScreen({
  message = "Loading MohallaMart...",
  subMessage,
}: PageLoadingScreenProps) {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % DEFAULT_TIPS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[55vh] flex flex-col items-center justify-center p-6 text-center select-none animate-fade-in"
    >
      {/* MohallaMart Glowing Spinner Badge */}
      <div className="relative w-20 h-20 mb-5 flex items-center justify-center">
        {/* Outer glowing pulsing aura */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#5B21F5]/20 to-purple-400/30 animate-ping opacity-60" />
        
        {/* Spinning track ring */}
        <div className="absolute inset-0 rounded-full border-3 border-[#EDE9FE] border-t-[#5B21F5] border-r-[#8B5CF6] animate-spin" />

        {/* Central Logo Box */}
        <div className="w-14 h-14 rounded-2xl bg-white shadow-md border border-[#E4E0F5] flex items-center justify-center text-2xl relative z-10 animate-pulse">
          🛍️
        </div>

        {/* Moving Delivery Scooter Accent */}
        <span className="absolute -bottom-1 -right-1 text-sm bg-white p-1 rounded-full shadow border border-purple-200 animate-bounce">
          🛵
        </span>
      </div>

      {/* Main Status Text */}
      <h2 className="text-base sm:text-lg font-black font-display text-[#1A1A2E] tracking-tight mb-1">
        {message}
      </h2>

      {/* Dynamic Sub-message / Micro-copy */}
      <p className="text-xs text-[#7C6FA0] font-medium min-h-[1.5rem] transition-all duration-300">
        {subMessage || DEFAULT_TIPS[tipIndex]}
      </p>

      {/* Progress Dots */}
      <div className="flex items-center gap-1.5 mt-3">
        <span className="w-1.5 h-1.5 rounded-full bg-[#5B21F5] animate-bounce [animation-delay:-0.3s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6] animate-bounce [animation-delay:-0.15s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899] animate-bounce" />
      </div>
    </div>
  );
}
