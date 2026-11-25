import { apiFetch as fetch } from "@shared/lib/http";
import { useState, useEffect, useCallback } from "react";

export interface NetworkStatus {
  isOnline: boolean;
  wasOffline: boolean;
  reconnectCount: number;
  retryConnection: () => Promise<boolean>;
}

export function useNetworkStatus(): NetworkStatus {
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== "undefined" && typeof navigator.onLine === "boolean"
      ? navigator.onLine
      : true;
  });

  const [wasOffline, setWasOffline] = useState(false);
  const [reconnectCount, setReconnectCount] = useState(0);

  const checkRealConnection = useCallback(async (): Promise<boolean> => {
    // 1. First verify browser's navigator.onLine flag
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setIsOnline(false);
      setWasOffline(true);
      return false;
    }

    // 2. Perform a lightweight ping to verify actual internet connectivity
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      // Attempt ping to local dev server or favicon/robots endpoint with cache-busting
      const response = await fetch(`/robots.txt?_ping=${Date.now()}`, {
        method: "HEAD",
        cache: "no-store",
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const online = response.ok || response.status < 500;
      setIsOnline(online);
      if (!online) setWasOffline(true);
      return online;
    } catch {
      // Fallback: If local fetch is aborted or fails, test navigator.onLine
      const fallback = typeof navigator !== "undefined" ? navigator.onLine : true;
      setIsOnline(fallback);
      if (!fallback) setWasOffline(true);
      return fallback;
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      checkRealConnection().then((connected) => {
        if (connected) {
          setIsOnline(true);
          setReconnectCount((c) => c + 1);
        }
      });
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Periodic lightweight heartbeat check every 25 seconds
    const interval = setInterval(() => {
      if (!navigator.onLine) {
        setIsOnline(false);
        setWasOffline(true);
      }
    }, 25000);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(interval);
    };
  }, [checkRealConnection]);

  return {
    isOnline,
    wasOffline,
    reconnectCount,
    retryConnection: checkRealConnection,
  };
}

export default useNetworkStatus;
