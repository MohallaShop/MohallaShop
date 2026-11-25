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
          className="offlinescreen__layout-001 animate-bounce-subtle"
        >
          <span className="offlinescreen__status-badge-001" />
          <span className="offlinescreen__text-001">📶</span>
          <span>Back Online! Reconnected to MohallShop.</span>
        </div>
      )}

      {/* ─── 2. STICKY TOP OFFLINE WARNING BANNER (When offline but browsing cached content) ─── */}
      {!isOnline && !isFullScreen && (
        <div
          role="alert"
          className="offlinescreen__layout-002 animate-fade-in"
        >
          <div className="offlinescreen__layout-003">
            <span className="offlinescreen__text-002">⚠️</span>
            <span className="offlinescreen__text-003">
              <strong>No Internet Connection.</strong> MohallShop will automatically reconnect when network returns.
            </span>
          </div>
          <button
            type="button"
            onClick={handleManualRetry}
            disabled={isRetrying}
            className="offlinescreen__action-button-001"
          >
            {isRetrying ? (
              <>
                <svg className="offlinescreen__icon-001" viewBox="0 0 24 24" fill="none">
                  <circle className="offlinescreen__circle-001" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="offlinescreen__path-001" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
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
        <div className="offlinescreen__overlay-001">
          <div className="offlinescreen__card-001 animate-scale-up">
            {/* Animated Offline Graphic */}
            <div className="offlinescreen__layout-004">
              <div className="offlinescreen__positioned-layer-001" />
              <div className="offlinescreen__layout-005">
                📡
                <span className="offlinescreen__status-badge-002">
                  ✕
                </span>
              </div>
            </div>

            {/* Offline Messages */}
            <div className="offlinescreen__container-001">
              <span className="offlinescreen__status-badge-003">
                Network Disconnected
              </span>
              <h1 className="offlinescreen__heading-001">
                No Internet Connection
              </h1>
              <p className="offlinescreen__copy-001">
                You appear to be offline. Please check your Wi-Fi or mobile data connection.
              </p>
            </div>

            {/* Troubleshooting Checklist */}
            <div className="offlinescreen__container-002">
              <div className="offlinescreen__layout-006">
                <span>💡</span>
                <span>Quick Troubleshooting:</span>
              </div>
              <ul className="offlinescreen__ul-001">
                <li>Turn Wi-Fi or Mobile Data off and on again.</li>
                <li>Check if Airplane Mode is accidentally active.</li>
                <li>MohallShop will automatically resume your cart & shopping when back online.</li>
              </ul>
            </div>

            {/* Retry Error Notification */}
            {retryMessage && (
              <div className="offlinescreen__layout-007 animate-fade-in">
                <span>⚠️</span>
                <span>{retryMessage}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="offlinescreen__container-003">
              <button
                type="button"
                onClick={handleManualRetry}
                disabled={isRetrying}
                className="offlinescreen__action-button-002"
              >
                {isRetrying ? (
                  <>
                    <svg className="offlinescreen__icon-002" viewBox="0 0 24 24" fill="none">
                      <circle className="offlinescreen__circle-001" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="offlinescreen__path-001" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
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
                className="offlinescreen__action-button-003"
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
