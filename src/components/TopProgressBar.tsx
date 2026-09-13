import React from "react";

type TopProgressBarProps = {
  progress: number; // 0 to 100
  visible: boolean;
};

export default function TopProgressBar({ progress, visible }: TopProgressBarProps) {
  if (!visible && progress === 0) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 pointer-events-none z-[9999] transition-opacity duration-300"
      style={{ opacity: visible ? 1 : 0 }}
      aria-hidden="true"
    >
      {/* Background track (subtle) */}
      <div className="w-full h-[3px] bg-transparent">
        {/* Animated glowing progress line */}
        <div
          className="h-full bg-gradient-to-r from-[#5B21F5] via-[#8B5CF6] to-[#EC4899] transition-all duration-200 ease-out relative"
          style={{
            width: `${Math.min(100, Math.max(0, progress))}%`,
            boxShadow: "0 0 10px rgba(139, 92, 246, 0.8), 0 0 4px rgba(236, 72, 153, 0.8)",
          }}
        >
          {/* Leading edge bright head */}
          <div className="absolute right-0 top-0 bottom-0 w-6 bg-white/70 blur-[1px]" />
        </div>
      </div>
    </div>
  );
}
