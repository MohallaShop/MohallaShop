import { useState } from "react";
import type { Address, CartItem, OrderRecord, User } from "@/types";
import { apiCreateOrder } from "@/lib/api";
import { paymentService, type PaymentMethod } from "@/lib/payment";
import type { DeliverySelection } from "./DeliveryOptionsSelector";

type Props = {
  cartItems: CartItem[]; user: User | null; selectedAddress: Address;
  deliverySelection?: DeliverySelection; selectedPaymentMethod?: PaymentMethod;
  onSelectPaymentMethod?: (method: PaymentMethod) => void; onBackToCheckout: () => void;
  onPaymentSuccess: (order: OrderRecord, orderId: number, orderNumber: string) => void;
};
type Section = "upi" | "card" | "emi" | "netbanking" | null;

function Chevron({ open }: { open: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={`h-4 w-4 ${open ? "rotate-180" : ""}`}><path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function Icon({ children }: { children: React.ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5 shrink-0">{children}</svg>;
}
function PaymentQr({ blurred = false }: { blurred?: boolean }) {
  const blocks = [[48,4,8,8],[64,4,8,8],[84,4,8,8],[44,18,12,8],[64,18,8,12],[84,18,12,8],[4,48,8,12],[20,48,12,8],[40,44,8,8],[56,40,12,12],[76,44,8,12],[92,40,12,8],[44,60,8,12],[60,60,8,8],[76,60,12,8],[92,60,8,12],[4,76,12,8],[20,72,8,12],[40,76,12,8],[56,72,8,12],[72,76,8,12],[88,76,12,8],[44,92,8,8],[60,92,12,8],[80,92,8,12],[96,88,8,8],[48,108,8,8],[64,104,8,12],[80,108,12,8]];
  const finder = (x: number, y: number) => <g><rect x={x} y={y} width="28" height="28" fill="#1A1A1A" /><rect x={x + 5} y={y + 5} width="18" height="18" fill="white" /><rect x={x + 9} y={y + 9} width="10" height="10" fill="#1A1A1A" /></g>;
  return <svg viewBox="0 0 128 128" aria-label="UPI QR code" className={`h-full w-full bg-white p-1 ${blurred ? "blur-[2px]" : ""}`}>{finder(4, 4)}{finder(96, 4)}{finder(4, 96)}{blocks.map(([x, y, w, h], index) => <rect key={index} x={x} y={y} width={w} height={h} fill="#1A1A1A" />)}<circle cx="64" cy="64" r="13" fill="#5f259f" stroke="white" strokeWidth="3" /><text x="64" y="70" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">पे</text></svg>;
}

export default function PaymentPage({ cartItems, user, selectedAddress, deliverySelection, selectedPaymentMethod = "upi", onSelectPaymentMethod, onBackToCheckout, onPaymentSuccess }: Props) {
  const initial = selectedPaymentMethod === "card" ? "card" : selectedPaymentMethod === "netbanking" ? "netbanking" : "upi";
  const [open, setOpen] = useState<Section>(initial);
  const [method, setMethod] = useState<PaymentMethod>(selectedPaymentMethod === "cod" ? "upi" : selectedPaymentMethod);
  const [upi, setUpi] = useState("gpay");
  const [upiId, setUpiId] = useState("");
  const [showQr, setShowQr] = useState(false);
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [bank, setBank] = useState("SBI");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [idempotencyKey] = useState(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);

  const delivery = deliverySelection || { type: "instant", effectiveDateLabel: "Today", effectiveTimeLabel: "10:00 AM – 12:00 PM", summaryLabel: "10–15 mins" } as DeliverySelection;
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = delivery.type === "pickup" || subtotal >= 199 || !subtotal ? 0 : 40;
  const packagingFee = delivery.type === "pickup" || !subtotal ? 0 : 7;
  const total = subtotal + deliveryFee + packagingFee + (subtotal ? 6 : 0);
  const choose = (section: Section, next: PaymentMethod) => { setOpen(open === section ? null : section); setMethod(next); onSelectPaymentMethod?.(next); setError(""); };
  const selectCod = () => { setOpen(null); setMethod("cod"); onSelectPaymentMethod?.("cod"); setError(""); };

  const pay = async () => {
    setError("");
    if (!cartItems.length) return setError("Your cart is empty. Please add products to continue.");
    if (method === "upi" && upi === "custom" && !upiId.includes("@")) return setError("Please enter a valid UPI ID.");
    if (method === "card" && (card.replace(/\s/g, "").length < 15 || expiry.length < 5 || cvv.length < 3)) return setError("Please enter valid card details.");
    setLoading(true);
    try {
      const customerName = selectedAddress.receiver_name || selectedAddress.name || user?.name || "Customer";
      const customerPhone = selectedAddress.receiver_phone || selectedAddress.phone || user?.mobile || "9999999999";
      const session = await paymentService.createPaymentOrder({ amount: total, customerName, customerPhone });
      const result = await paymentService.openPaymentGateway({ paymentOrderId: session.paymentOrderId, details: { amount: total, customerName, customerPhone }, method, upiApp: upi });
      const verification = await paymentService.verifyPayment(result);
      if (!verification.verified) throw new Error(verification.error);
      const response = await apiCreateOrder({ userId: user?.id, idempotencyKey, shopName: cartItems[0]?.shop || "Mohalla Kirana", shopAddress: "Main Bazaar, Civil Lines, Morena", shopPhone: "+91 98260 12345", shopImage: cartItems[0]?.img || "/images/1604719312566-8912e9227c6a.jpg", items: cartItems, itemsTotal: subtotal, deliveryFee, packagingFee, platformFee: subtotal ? 6 : 0, discount: 0, taxes: 0, total, paymentMethod: method, paymentStatus: "paid", deliveryAddress: selectedAddress, deliveryOption: delivery.type, scheduledSlot: delivery.type === "instant" ? "" : `${delivery.effectiveDateLabel} • ${delivery.effectiveTimeLabel}`, estimatedDelivery: delivery.summaryLabel });
      onPaymentSuccess(response.order, response.orderId, response.orderNumber);
    } catch (err: any) { setError(err?.message || "Payment could not be completed. Please try again."); } finally { setLoading(false); }
  };
  const row = "w-full rounded-xl border border-[#e4e0f5] bg-white text-left";
  const label = "flex min-h-[63px] w-full items-center gap-3 px-3.5";

  return <div className="min-h-screen bg-[#f3e9e9] sm:py-5"><main className="mx-auto min-h-screen w-full max-w-[390px] bg-white font-[var(--font-body)] shadow-sm">
    <header className="flex items-center justify-between px-3 pt-5 pb-3"><div className="flex items-center gap-3"><button type="button" onClick={onBackToCheckout} aria-label="Back" className="rounded-full p-1 hover:bg-gray-100"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5"><path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" /></svg></button><div><p className="text-[10px] text-gray-600">Step 3 of 3</p><h1 className="text-[15px] font-bold">Payments</h1></div></div><span className="rounded-sm bg-gray-50 px-1.5 py-0.5 text-[10px]">♙ 100% Secure</span></header>
    <section className="mx-3 rounded-xl bg-[#f7f8fb] p-2.5"><div className="flex items-center justify-between rounded-md bg-[#edf3ff] px-3 py-3"><span className="flex items-center gap-1 text-[11px] text-[#3347a4]">Total Amount <Chevron open={false} /></span><b className="text-[14px] text-[#073ee8]">₹{total.toLocaleString("en-IN")}</b></div></section>
    {error && <p className="mx-3 mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
    <section className="space-y-2.5 px-3 pt-3">
      <div className={row}><button type="button" onClick={() => choose("upi", "upi")} className={label}><Icon><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 10h5M7 14h3M16 8v8M13.5 12H19" /></Icon><span className="flex-1"><b className="block text-[13px]">UPI</b><small className="text-[11px] text-[var(--color-text-muted)]">Pay by any UPI app</small></span><Chevron open={open === "upi"} /></button>{open === "upi" && <div className="border-t border-gray-100 px-3.5 pb-3 pt-3"><div className="mx-auto w-[214px] rounded-xl border border-[#bfd2ff] bg-[#f8fbff] p-3 text-center"><p className="text-[9px] font-medium tracking-wide text-[var(--color-text-muted)]">AMOUNT</p><p className="mt-0.5 text-[14px] font-bold">₹{total.toLocaleString("en-IN")}</p><div className="relative mx-auto mt-2 h-[122px] w-[122px]"><PaymentQr blurred={!showQr} />{!showQr && <button type="button" onClick={() => setShowQr(true)} className="absolute inset-0 m-auto h-8 rounded-md border border-[#0b56e8] bg-white px-2 text-[11px] font-medium text-[#0b56e8] shadow-sm">Show QR code</button>}</div><div className="mt-2 flex justify-center gap-2 text-[13px]"><span>🌈</span><span className="rounded-full bg-[#5f259f] px-1 text-[10px] text-white">पे</span><span className="rounded bg-[#168ce0] px-1 text-[9px] text-white">pay</span><span>◆</span></div><p className="mt-1 text-[9px] text-[var(--color-text-muted)]">or any other UPI app</p></div><p className="mt-3 text-center text-[10px] text-[var(--color-text-muted)]">Do not hit back or close this screen until the transaction is complete</p><div className="mt-3 flex gap-2">{["gpay", "phonepe", "paytm"].map((app) => <button key={app} type="button" onClick={() => setUpi(app)} className={`rounded border px-2 py-1 text-[10px] capitalize ${upi === app ? "border-[#5b21f5] bg-[#f8f6ff] text-[#5b21f5]" : "border-gray-200"}`}>{app === "gpay" ? "Google Pay" : app === "phonepe" ? "PhonePe" : "Paytm"}</button>)}</div><input value={upiId} onChange={(e) => { setUpiId(e.target.value); setUpi("custom"); }} placeholder="Or enter UPI ID" className="mt-2 w-full rounded border border-gray-200 px-2 py-2 text-xs outline-none focus:border-[#5b21f5]" /></div>}</div>
      <div className={row}><button type="button" onClick={() => choose("card", "card")} className={label}><Icon><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h3" /></Icon><span className="flex-1"><b className="block text-[12px]">Credit / Debit / ATM Card</b><small className="block text-[10px] text-gray-500">Add and secure cards as per RBI guidelines</small><small className="text-[10px] text-green-700">Get upto 5% cashback · 2 offers available</small></span><Chevron open={open === "card"} /></button>{open === "card" && <div className="grid grid-cols-2 gap-2 border-t border-gray-100 px-3.5 pb-3 pt-2"><input value={card} onChange={(e) => setCard(e.target.value)} placeholder="Card number" className="col-span-2 rounded border border-gray-200 px-2 py-2 text-xs" /><input value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="MM / YY" className="rounded border border-gray-200 px-2 py-2 text-xs" /><input value={cvv} onChange={(e) => setCvv(e.target.value)} placeholder="CVV" type="password" className="rounded border border-gray-200 px-2 py-2 text-xs" /></div>}</div>
      <div className={row}><button type="button" onClick={() => choose("emi", "card")} className={label}><Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 2v4M16 2v4M7 11h10M8 15h4" /></Icon><span className="flex-1"><b className="block text-[12px]">EMI</b><small className="text-[10px] text-green-700">Credit Card EMI</small></span><Chevron open={open === "emi"} /></button>{open === "emi" && <p className="border-t border-gray-100 px-3.5 py-2 text-[11px] text-gray-600">Choose a credit card to view eligible EMI plans.</p>}</div>
      <div className={row}><button type="button" onClick={() => choose("netbanking", "netbanking")} className={label}><Icon><path d="m3 9 9-5 9 5" /><path d="M5 10v7M9 10v7M15 10v7M19 10v7M3 20h18" /></Icon><b className="flex-1 text-[12px]">Net Banking</b><Chevron open={open === "netbanking"} /></button>{open === "netbanking" && <div className="border-t border-gray-100 px-3.5 py-2"><select value={bank} onChange={(e) => setBank(e.target.value)} className="w-full rounded border border-gray-200 px-2 py-2 text-xs"><option>SBI</option><option>HDFC Bank</option><option>ICICI Bank</option><option>Axis Bank</option></select></div>}</div>
      <button type="button" onClick={selectCod} className={`${row} ${method === "cod" ? "border-[#5b21f5] bg-[#f8f6ff]" : ""} ${label}`}><Icon><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></Icon><span className="flex-1"><b className="block text-[13px]">Cash on Delivery</b><small className="text-[11px] text-[var(--color-text-muted)]">Pay when your order arrives</small></span>{method === "cod" && <span className="text-[10px] font-medium text-[#5b21f5]">Selected</span>}</button>
    </section>
    <div className="px-3 py-5 text-center text-[15px] text-gray-500">35 Crore happy customers and<br />counting!<div className="mt-2 text-xl">⌣</div></div>
    <div className="sticky bottom-0 border-t border-gray-100 bg-white p-3"><button type="button" onClick={pay} disabled={loading} className="w-full rounded-lg bg-[#0b56e8] py-3 text-sm font-bold text-white disabled:opacity-60">{loading ? "Processing…" : `Pay ₹${total.toLocaleString("en-IN")}`}</button></div>
  </main></div>;
}
