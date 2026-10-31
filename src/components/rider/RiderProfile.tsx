import React, { useState, useEffect } from "react";
import {
  User,
  Bike,
  ShieldCheck,
  CreditCard,
  Phone,
  HelpCircle,
  AlertCircle,
  LogOut,
  ExternalLink,
  Plus,
  RefreshCw,
  CheckCircle2,
  Trash2,
  FileText,
  MapPin,
  Heart,
  Volume2,
  Languages,
  ChevronRight,
  X,
  MessageSquare,
} from "lucide-react";
import type { Rider, RiderSupportTicket } from "@/types/rider";
import { logoutRider, createRiderSupportTicket, fetchRiderSupportTickets, triggerRiderSos } from "@/lib/riderApi";

interface RiderProfileProps {
  rider: Rider;
  onLogout: () => void;
  onOpenKyc: () => void;
}

export const RiderProfile: React.FC<RiderProfileProps> = ({
  rider,
  onLogout,
  onOpenKyc,
}) => {
  const [tickets, setTickets] = useState<RiderSupportTicket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketCategory, setTicketCategory] = useState("payout");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketDesc, setTicketDesc] = useState("");
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState<string | null>(null);

  // App preferences
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const loadTickets = async () => {
    setLoadingTickets(true);
    try {
      const res = await fetchRiderSupportTickets();
      if (res.success && res.tickets) {
        setTickets(res.tickets);
      }
    } catch {}
    setLoadingTickets(false);
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketDesc.trim()) return;

    setSubmittingTicket(true);
    try {
      const res = await createRiderSupportTicket({
        category: ticketCategory,
        subject: ticketSubject.trim(),
        description: ticketDesc.trim(),
      });
      if (res.success) {
        setTicketSuccess("Support ticket #" + (res.ticketNumber || "NEW") + " raised successfully!");
        setShowTicketModal(false);
        setTicketSubject("");
        setTicketDesc("");
        loadTickets();
        setTimeout(() => setTicketSuccess(null), 4000);
      }
    } catch {}
    setSubmittingTicket(false);
  };

  const handleLogout = () => {
    logoutRider();
    onLogout();
  };

  return (
    <div className="max-w-md mx-auto px-4 py-3 w-full space-y-4 pb-20">
      {/* ──────────────────────────────────────────────────────────────────────────
          RIDER PROFILE HEADER CARD
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-purple-600/20 shrink-0">
            {rider.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-base font-black text-slate-900 dark:text-white truncate">
                {rider.name}
              </h2>
              {rider.kyc_status === "approved" && (
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              )}
            </div>
            <p className="text-xs text-slate-500 font-mono">+91 {rider.phone.replace(/[^0-9]/g, "").slice(-10)}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-bold bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-md uppercase">
                {rider.vehicle_type} ({rider.vehicle_number || "Verified"})
              </span>
              <span className="text-[10px] text-amber-500 font-bold">
                ★ {rider.rating.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
          <span className="text-slate-500">Partner ID:</span>
          <span className="font-mono font-bold text-purple-600 dark:text-purple-400">
            MHL-RDR-{String(rider.id).padStart(4, "0")}
          </span>
        </div>
      </div>

      {ticketSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{ticketSuccess}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          GOVT DOCUMENTS & KYC STATUS SECTION
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-purple-600" />
            Verification & Documents
          </h3>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
              rider.kyc_status === "approved"
                ? "bg-emerald-500/10 text-emerald-600"
                : rider.kyc_status === "rejected"
                ? "bg-red-500/10 text-red-600"
                : "bg-amber-500/10 text-amber-600"
            }`}
          >
            {rider.kyc_status}
          </span>
        </div>

        {/* 4 Document Status Rows — derived from the URLs stored on the rider record */}
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <span className="text-slate-600 dark:text-slate-400">Aadhaar Card (Govt ID)</span>
            <span className={`font-bold text-[11px] ${rider.id_card_front_url ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}`}>
              {rider.id_card_front_url ? "✓ Uploaded" : "Not uploaded"}
            </span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <span className="text-slate-600 dark:text-slate-400">Driving License ({rider.driving_license_number || "DL"})</span>
            <span className={`font-bold text-[11px] ${rider.driving_license_url ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}`}>
              {rider.driving_license_url ? "✓ Uploaded" : "Not uploaded"}
            </span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <span className="text-slate-600 dark:text-slate-400">Vehicle RC Smart Card</span>
            <span className={`font-bold text-[11px] ${rider.rc_document_url ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}`}>
              {rider.rc_document_url ? "✓ Uploaded" : "Not uploaded"}
            </span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <span className="text-slate-600 dark:text-slate-400">Payout Destination</span>
            <span className="font-mono font-bold text-[11px] text-purple-600 dark:text-purple-400">
              {rider.upi_id || "Bank IMPS"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenKyc}
          className="w-full py-2 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold rounded-xl text-xs hover:bg-purple-100 transition-all border border-purple-200 dark:border-purple-800"
        >
          View / Update Full KYC Application
        </button>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          APP PREFERENCES & SOUND SETTINGS
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm space-y-2.5 text-xs">
        <h3 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
          Partner App Settings
        </h3>

        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-purple-600" />
            <span className="text-slate-700 dark:text-slate-300">Order Dispatch Chime Sound</span>
          </div>
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`w-10 h-6 rounded-full transition-colors relative ${
              soundEnabled ? "bg-purple-600" : "bg-slate-300 dark:bg-slate-700"
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                soundEnabled ? "left-5" : "left-1"
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between py-1 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Languages className="w-4 h-4 text-purple-600" />
            <span className="text-slate-700 dark:text-slate-300">App Language (भाषा)</span>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                language === "en" ? "bg-purple-600 text-white" : "text-slate-400"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage("hi")}
              className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                language === "hi" ? "bg-purple-600 text-white" : "text-slate-400"
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          SUPPORT & HELPDESK TICKETS
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-purple-600" />
            Fleet Support & Helpline
          </h3>
          <button
            type="button"
            onClick={() => setShowTicketModal(true)}
            className="text-[11px] font-bold text-purple-600 hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            Raise Ticket
          </button>
        </div>

        <div className="p-3 bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/40 rounded-2xl flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">24x7 Partner Helpline</span>
            <span className="text-[10px] text-slate-500">Morena Fleet Control Room</span>
          </div>
          <a
            href="tel:+919179945678"
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-sm"
          >
            <Phone className="w-3 h-3" />
            Call Now
          </a>
        </div>

        {tickets.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Recent Tickets:</span>
            {tickets.slice(0, 3).map((t) => (
              <div
                key={t.id}
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs border border-slate-200 dark:border-slate-700/60"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white leading-tight">{t.subject}</p>
                  <span className="text-[10px] text-slate-500">#{t.ticket_number}</span>
                </div>
                <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase">
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          LOGOUT BUTTON & CONFIRMATION
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="pt-2">
        {showLogoutConfirm ? (
          <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-2xl text-center space-y-2">
            <p className="text-xs font-bold text-red-600 dark:text-red-400">
              Confirm Logout from MohallaRider?
            </p>
            <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-1.5 bg-red-600 text-white font-bold rounded-xl text-xs"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full py-3 bg-slate-100 dark:bg-slate-800/80 hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-700 dark:text-slate-300 hover:text-red-600 font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Delivery Partner Account</span>
          </button>
        )}
      </div>

      {/* Raise Support Ticket Modal */}
      {showTicketModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-purple-600" />
                Raise Support Ticket
              </h3>
              <button
                type="button"
                onClick={() => setShowTicketModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Issue Category
                </label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                >
                  <option value="payout">Payout / Wallet Issue</option>
                  <option value="order_dispute">Order Dispute / Distance Error</option>
                  <option value="app_glitch">App Glitch / GPS Issue</option>
                  <option value="uniform_gear">T-Shirt & Bag Delivery</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Surge pay missing for Order #1042"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Provide brief details..."
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600 resize-none"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowTicketModal(false)}
                  className="w-1/3 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTicket}
                  className="w-2/3 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs shadow-md transition-all"
                >
                  {submittingTicket ? "Submitting..." : "Submit Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default RiderProfile;
