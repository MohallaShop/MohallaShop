import React, { useState, useEffect } from "react";

interface OfflineScreenProps {
  isOnline: boolean;
  wasOffline: boolean;
  reconnectCount: number;
  onRetry: () => Promise<boolean>;
  isFullScreen?: boolean;
}

export default function OfflineScreen({
  isOnline,
  wasOffline,
  reconnectCount,
  onRetry,
  isFullScreen = false,
}: OfflineScreenProps) {
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryMessage, setRetryMessage] = useState<string | null>(null);
  const [showReconnectedToast, setShowReconnectedToast] = useState(false);

  // When connection is restored after being offline, show a celebratory green toast for 3.5s
  useEffect(() => {
    if (isOnline && wasOffline && reconnectCount > 0) {
      setShowReconnectedToast(true);
      const timer = setTimeout(() => setShowReconnectedToast(false), 3500);
      return () => clearTimeout(timer);
    }
  }, [isOnline, wasOffline, reconnectCount]);

  const handleManualRetry = async () => {
    setIsRetrying(true);
    setRetryMessage(null);
    try {
      const connected = await onRetry();
      if (!connected) {
        setRetryMessage("Still offline. Please verify Wi-Fi / mobile data and try again.");
      }
    } catch {
      setRetryMessage("Connection attempt timed out. Please try again.");
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <>
      {/* ─── 1. RECONNECTED SUCCESS TOAST (Floats at top when back online) ─── */}
      {showReconnectedToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[99999] bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] text-white px-4 py-2.5 rounded-2xl shadow-xl shadow-[#5B21F5]/30 flex items-center gap-2.5 text-xs font-bold animate-bounce-subtle select-none border border-[#DDD6FE]/40"
        >
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span className="text-base">📶</span>
          <span>Back Online! Reconnected to MohallaMart.</span>
        </div>
      )}

      {/* ─── 2. STICKY TOP OFFLINE WARNING BANNER (When offline but browsing cached content) ─── */}
      {!isOnline && !isFullScreen && (
        <div
          role="alert"
          className="fixed top-0 left-0 right-0 z-[99990] bg-gradient-to-r from-amber-600 via-amber-700 to-rose-700 text-white text-xs font-semibold px-4 py-2 shadow-md flex items-center justify-between gap-3 animate-fade-in"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="animate-pulse text-base">⚠️</span>
            <span className="truncate">
              <strong>No Internet Connection.</strong> MohallaMart will automatically reconnect when network returns.
            </span>
          </div>
          <button
            type="button"
            onClick={handleManualRetry}
            disabled={isRetrying}
            className="flex-shrink-0 bg-white/20 hover:bg-white/30 active:bg-white/40 text-white text-[11px] font-bold px-3 py-1 rounded-lg transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
          >
            {isRetrying ? (
              <>
                <svg className="animate-spin h-3 w-3 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>Checking...</span>
              </>
            ) : (
              <>
                <span>🔄</span>
                <span>Retry</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* ─── 3. FULL-SCREEN OFFLINE INTERFACE (For full-page offline lock) ─── */}
      {!isOnline && isFullScreen && (
        <div className="fixed inset-0 z-[99998] bg-[#FAF9FF] flex items-center justify-center p-4 select-none overflow-y-auto">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#E4E0F5] shadow-2xl p-6 sm:p-8 text-center space-y-5 animate-scale-up">
            {/* Animated Offline Graphic */}
            <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-rose-100 animate-ping opacity-40" />
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-rose-50 to-rose-100 border border-rose-200 flex items-center justify-center text-4xl shadow-inner relative z-10">
                📡
                <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-rose-600 text-white text-xs font-black flex items-center justify-center border-2 border-white shadow">
                  ✕
                </span>
              </div>
            </div>

            {/* Offline Messages */}
            <div className="space-y-2">
              <span className="text-[11px] font-extrabold tracking-wider uppercase text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                Network Disconnected
              </span>
              <h1 className="text-xl sm:text-2xl font-black font-display text-[#1A1A2E] tracking-tight">
                No Internet Connection
              </h1>
              <p className="text-xs sm:text-sm text-[#7C6FA0] leading-relaxed max-w-sm mx-auto">
                You appear to be offline. Please check your Wi-Fi or mobile data connection.
              </p>
            </div>

            {/* Troubleshooting Checklist */}
            <div className="bg-[#FAF9FF] border border-[#E4E0F5] rounded-2xl p-3.5 text-left text-xs text-[#475569] space-y-2">
              <div className="font-bold text-[#1A1A2E] text-[11.5px] flex items-center gap-1.5">
                <span>💡</span>
                <span>Quick Troubleshooting:</span>
              </div>
              <ul className="space-y-1 pl-5 list-disc text-[11px] text-[#64748B]">
                <li>Turn Wi-Fi or Mobile Data off and on again.</li>
                <li>Check if Airplane Mode is accidentally active.</li>
                <li>MohallaMart will automatically resume your cart & shopping when back online.</li>
              </ul>
            </div>

            {/* Retry Error Notification */}
            {retryMessage && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-[11.5px] text-rose-700 font-semibold flex items-center justify-center gap-1.5 animate-fade-in">
                <span>⚠️</span>
                <span>{retryMessage}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                onClick={handleManualRetry}
                disabled={isRetrying}
                className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] disabled:opacity-50 text-white font-extrabold py-3 px-5 rounded-2xl shadow-lg shadow-[#5B21F5]/25 flex items-center justify-center gap-2 transition-all cursor-pointer text-sm active:scale-[0.98]"
              >
                {isRetrying ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Checking Connection...</span>
                  </>
                ) : (
                  <>
                    <span>🔄</span>
                    <span>Retry Connection</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="w-full bg-white hover:bg-slate-50 text-[#7C6FA0] hover:text-[#1A1A2E] font-bold py-2.5 px-4 rounded-xl border border-[#E4E0F5] transition-all cursor-pointer text-xs"
              >
                Reload Entire Page
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
