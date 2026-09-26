/**
 * MohallaMart UPI Gateway & Deep Link Utilities
 * Configured directly from merchant QR code (public/phonepe-qr.png)
 * Decoded payload: upi://pay?pa=6263266817@axl&pn=BHANU%20PRATAP%20JONWAR&mc=0000&mode=02&purpose=00
 */

export const MERCHANT_UPI_CONFIG = {
  vpa: "6263266817@axl",
  name: "BHANU PRATAP JONWAR",
  merchantCode: "0000",
  mode: "02",
  purpose: "00",
  note: "MohallaMart Order",
  qrImage: "/phonepe-qr.png",
};

export type UpiAppType = "phonepe" | "gpay" | "paytm" | "any";

export function buildUpiUri(options: {
  amount: number;
  app?: UpiAppType;
  note?: string;
}): string {
  const { vpa, name, merchantCode, mode, purpose, note } = MERCHANT_UPI_CONFIG;
  const am = Math.max(0, options.amount);
  const tn = encodeURIComponent(options.note || note);
  const pn = encodeURIComponent(name);
  const baseParams = `pa=${vpa}&pn=${pn}&mc=${merchantCode}&mode=${mode}&purpose=${purpose}&am=${am}&cu=INR&tn=${tn}`;

  switch (options.app) {
    case "phonepe":
      return `phonepe://pay?${baseParams}`;
    case "gpay":
      // Google Pay native Android URI scheme is tez://upi/pay
      return `tez://upi/pay?${baseParams}`;
    case "paytm":
      // Paytm native URI scheme
      return `paytmmp://pay?${baseParams}`;
    case "any":
    default:
      // Generic UPI intent handler (opens Android/iOS UPI chooser sheet)
      return `upi://pay?${baseParams}`;
  }
}

/**
 * Generates dynamic QR code image URL encoded with the exact order amount
 */
export function buildUpiQrCodeUrl(amount: number, note?: string): string {
  const uri = buildUpiUri({ amount, app: "any", note: note || "MohallaMart Order" });
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=${encodeURIComponent(uri)}`;
}

export function isMobileDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isTouch = navigator.maxTouchPoints > 1;
  const isMobileUa = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua);
  const isSmallScreen = window.innerWidth <= 768;
  return isMobileUa || (isTouch && isSmallScreen);
}
