import React, { useEffect, useState, useRef } from "react";

type TopProgressBarProps = {
  progress?: number; // 0 to 100 (optional, overrides internal state if provided)
  visible?: boolean;
};

// Global event helpers for triggering the Chrome-style top progress bar anywhere
export function startTopProgress() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("top-progress-start"));
  }
}

export function setTopProgress(percent: number) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("top-progress-set", { detail: percent }));
  }
}

export function doneTopProgress() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("top-progress-done"));
  }
}

export default function TopProgressBar({
  progress: externalProgress,
  visible: externalVisible,
}: TopProgressBarProps) {
  const [internalProgress, setInternalProgress] = useState(0);
  const [internalVisible, setInternalVisible] = useState(false);
  const trickleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isControlled = externalProgress !== undefined && externalVisible !== undefined;
  const activeProgress = isControlled ? externalProgress : internalProgress;
  const activeVisible = isControlled ? externalVisible : internalVisible;

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (trickleTimerRef.current) clearInterval(trickleTimerRef.current);
      if (finishTimeoutRef.current) clearTimeout(finishTimeoutRef.current);
    };
  }, []);

  // Initial Website Load animation
  useEffect(() => {
    // Notify index.html initial loader to hand off smoothly
    if (typeof window !== "undefined" && (window as any).__finishInitialPageLoader) {
      (window as any).__finishInitialPageLoader();
    }

    // Run initial website load progress line smoothly
    setInternalVisible(true);
    setInternalProgress(28);

    const t1 = setTimeout(() => {
      setInternalProgress((prev) => Math.max(prev, 62));
    }, 120);

    const t2 = setTimeout(() => {
      setInternalProgress((prev) => Math.max(prev, 88));
    }, 280);

    const t3 = setTimeout(() => {
      setInternalProgress(100);
      const t4 = setTimeout(() => {
        setInternalVisible(false);
        const t5 = setTimeout(() => {
          setInternalProgress(0);
        }, 300);
        return () => clearTimeout(t5);
      }, 180);
      return () => clearTimeout(t4);
    }, 500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  // Listen for global custom events
  useEffect(() => {
    const handleDone = () => {
      if (trickleTimerRef.current) clearInterval(trickleTimerRef.current);
      if (finishTimeoutRef.current) clearTimeout(finishTimeoutRef.current);
      setInternalProgress(100);

      finishTimeoutRef.current = setTimeout(() => {
        setInternalVisible(false);
        finishTimeoutRef.current = setTimeout(() => {
          setInternalProgress(0);
        }, 200);
      }, 150);
    };

    const handleStart = () => {
      if (finishTimeoutRef.current) clearTimeout(finishTimeoutRef.current);
      if (trickleTimerRef.current) clearInterval(trickleTimerRef.current);

      setInternalVisible(true);
      setInternalProgress(22);

      // Safety auto-complete timeout so progress bar never stays stuck running
      finishTimeoutRef.current = setTimeout(() => {
        handleDone();
      }, 450);

      // Trickle up smoothly like Chrome / YouTube / NProgress
      trickleTimerRef.current = setInterval(() => {
        setInternalProgress((old) => {
          if (old >= 88) {
            return old + 0.4 > 94 ? 94 : old + 0.4;
          }
          if (old >= 70) return old + 3;
          if (old >= 40) return old + 7;
          return old + 14;
        });
      }, 140);
    };

    const handleSet = (e: Event) => {
      const customEvent = e as CustomEvent<number>;
      if (typeof customEvent.detail === "number") {
        setInternalVisible(true);
        setInternalProgress(Math.min(100, Math.max(0, customEvent.detail)));
      }
    };

    window.addEventListener("top-progress-start", handleStart);
    window.addEventListener("top-progress-set", handleSet);
    window.addEventListener("top-progress-done", handleDone);

    return () => {
      window.removeEventListener("top-progress-start", handleStart);
      window.removeEventListener("top-progress-set", handleSet);
      window.removeEventListener("top-progress-done", handleDone);
    };
  }, []);

  if (!activeVisible && activeProgress === 0) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 pointer-events-none z-[99999] transition-opacity duration-300"
      style={{ opacity: activeVisible ? 1 : 0 }}
      aria-hidden="true"
    >
      {/* Background track (transparent) */}
      <div className="w-full h-[3.5px] bg-transparent overflow-hidden">
        {/* Animated glowing progress line matching cart button theme */}
        <div
          className="h-full bg-gradient-to-r from-[#5B21F5] via-[#4338CA] via-[#3B82F6] to-[#2563EB] transition-all duration-200 ease-out relative"
          style={{
            width: `${Math.min(100, Math.max(0, activeProgress))}%`,
            boxShadow:
              "0 0 12px rgba(91, 33, 245, 0.9), 0 0 6px rgba(59, 130, 246, 0.85), 0 0 3px rgba(37, 99, 235, 0.9)",
          }}
        >
          {/* Leading edge bright glowing head */}
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-r from-transparent to-white/95 blur-[0.5px]" />
          <div className="absolute -right-1 -top-0.5 -bottom-0.5 w-3 rounded-full bg-white shadow-[0_0_8px_#ffffff]" />
        </div>
      </div>
    </div>
  );
}
