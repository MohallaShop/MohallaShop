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
        setTicketSuccess("Support ticket submitted! Ticket #" + (res.ticketNumber || ""));
        setShowTicketModal(false);
        setTicketSubject("");
        setTicketDesc("");
        loadTickets();
        setTimeout(() => setTicketSuccess(null), 4000);
      }
    } catch {}
    setSubmittingTicket(false);
  };

  const handleSos = async () => {
    if (confirm("Send urgent EMERGENCY SOS alert to MohallaShop Control Room?")) {
      const res = await triggerRiderSos();
      if (res.success) {
        alert("EMERGENCY SOS DISPATCHED! Control room alerted.");
      }
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Profile Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-purple-600/20">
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
            <p className="text-xs text-slate-500 font-mono">+91 {rider.phone}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-bold bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-md uppercase">
                {rider.vehicle_type} ({rider.vehicle_number || "No Plate"})
              </span>
              <span className="text-[10px] text-amber-500 font-bold">
                ★ {rider.rating.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {ticketSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{ticketSuccess}</span>
        </div>
      )}

      {/* KYC & Identity Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-600" />
            KYC Verification Status
          </h3>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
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

        <div className="text-xs text-slate-500 space-y-1">
          <p>City: <strong>{rider.city} ({rider.service_pincode})</strong></p>
          <p>Driving Licence: <strong>{rider.driving_license_number || "Not on file"}</strong></p>
          <p>Payout Destination: <strong>{rider.upi_id || rider.bank_account_number || "Not provided"}</strong></p>
        </div>

        <button
          type="button"
          onClick={onOpenKyc}
          className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs transition-all"
        >
          View / Update KYC Documents
        </button>
      </div>

      {/* Support & Tickets Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-purple-600" />
            Partner Help & Tickets
          </h3>
          <button
            onClick={() => setShowTicketModal(true)}
            className="px-2.5 py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg text-[10px] flex items-center gap-1"
          >
            <Plus className="w-3 h-3" />
            New Ticket
          </button>
        </div>

        {tickets.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto">
            {tickets.map((t) => (
              <div key={t.id} className="py-2 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">{t.subject}</p>
                  <p className="text-[10px] text-slate-400 font-mono">#{t.ticket_number} · {t.category}</p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase">
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 text-center py-2">
            No active support tickets. Need help with a delivery? Create a ticket above.
          </p>
        )}
      </div>

      {/* Emergency Assistance */}
      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-3xl space-y-2">
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-xs">
          <AlertCircle className="w-4 h-4" />
          <span>Emergency Assistance / 24x7 Control Room</span>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-400">
          In case of road accident, medical emergency or physical threat during an active delivery trip:
        </p>
        <div className="flex gap-2">
          <a
            href="tel:+919826012345"
            className="w-1/2 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md"
          >
            <Phone className="w-3.5 h-3.5" /> Call Hotline
          </a>
          <button
            type="button"
            onClick={handleSos}
            className="w-1/2 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 border border-red-500/30"
          >
            SOS Incident Alert
          </button>
        </div>
      </div>

      {/* Logout & Account Settings */}
      <div className="pt-2">
        <button
          type="button"
          onClick={async () => {
            if (confirm("Are you sure you want to log out of your rider session?")) {
              await logoutRider();
              onLogout();
            }
          }}
          className="w-full py-3 bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-700 dark:text-slate-300 hover:text-red-600 font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Log Out from Partner Account
        </button>
      </div>

      {/* MODAL: New Support Ticket */}
      {showTicketModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Create Support Ticket
            </h3>

            <form onSubmit={handleCreateTicket} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Category
                </label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                >
                  <option value="payout">Payout / Earnings Issue</option>
                  <option value="order">Order Delivery Problem</option>
                  <option value="kyc">KYC / Document Verification</option>
                  <option value="technical">App / GPS Issue</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="e.g. UPI payout delayed"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  placeholder="Provide details..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTicketModal(false)}
                  className="w-1/3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTicket}
                  className="w-2/3 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs shadow-md"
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
