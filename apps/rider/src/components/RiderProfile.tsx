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
    <div className="rider-maximum-width-md rider-margin-inline-auto rider-padding-inline-4 rider-padding-block-3 rider-width-full rider-children-space-block-4 rider-padding-bottom-20">
      {/* ──────────────────────────────────────────────────────────────────────────
          RIDER PROFILE HEADER CARD
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-4 rider-box-shadow--2d736d">
        <div className="rider-display-flex rider-align-items-center rider-gap-3">
          <div className="rider-width-14 rider-height-14 rider-border-radius--32786c rider-background-gradient-to-tr rider-gradient-from-purple-600 rider-gradient-to-indigo-600 rider-text-color-white rider-display-flex rider-align-items-center rider-justify-content-center rider-font-weight-black rider-text-color-xl rider-box-shadow--2d6d64 rider-box-shadow--2f3230 rider-flex-shrink-">
            {rider.name.charAt(0).toUpperCase()}
          </div>
          <div className="rider-flex-1 rider-minimum-width-0">
            <div className="rider-display-flex rider-align-items-center rider-gap-1-5">
              <h2 className="rider-font-size--617365 rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white rider-text-truncate">
                {rider.name}
              </h2>
              {rider.kyc_status === "approved" && (
                <ShieldCheck className="rider-width-4 rider-height-4 rider-text-color-emerald-500 rider-flex-shrink-" />
              )}
            </div>
            <p className="rider-font-size- rider-text-color-slate-500 rider-font-family-">+91 {rider.phone.replace(/[^0-9]/g, "").slice(-10)}</p>
            <div className="rider-display-flex rider-align-items-center rider-gap-2 rider-margin-top-1">
              <span className="rider-font-size--70785d rider-font-weight-bold rider-background-purple-50 rider-dark-theme-background-purple-950 rider-text-color-purple-700 rider-dark-theme-text-color-purple-300 rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--2d6d64 rider-text-transform-uppercase">
                {rider.vehicle_type} ({rider.vehicle_number || "Verified"})
              </span>
              <span className="rider-font-size--70785d rider-text-color-amber-500 rider-font-weight-bold">
                ★ {rider.rating.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="rider-margin-top-3 rider-padding-top-3 rider-border-top-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-display-flex rider-justify-content-between rider-align-items-center rider-font-size-">
          <span className="rider-text-color-slate-500">Partner ID:</span>
          <span className="rider-font-family- rider-font-weight-bold rider-text-color-purple-600 rider-dark-theme-text-color-purple-400">
            MHL-RDR-{String(rider.id).padStart(4, "0")}
          </span>
        </div>
      </div>

      {ticketSuccess && (
        <div className="rider-padding-3 rider-background-emerald-500-10 rider-border-width-default rider-style-border-emerald-500-30 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-gap-2 rider-font-size- rider-text-color-emerald-600 rider-dark-theme-text-color-emerald-400">
          <CheckCircle2 className="rider-width-4 rider-height-4 rider-flex-shrink-" />
          <span>{ticketSuccess}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          GOVT DOCUMENTS & KYC STATUS SECTION
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-4 rider-box-shadow--2d736d rider-children-space-block-3">
        <div className="rider-display-flex rider-align-items-center rider-justify-content-between">
          <h3 className="rider-font-weight-bold rider-font-size- rider-text-color-slate-900 rider-dark-theme-text-color-white rider-text-transform-uppercase rider-letter-spacing-wider rider-display-flex rider-align-items-center rider-gap-1-5">
            <ShieldCheck className="rider-width-4 rider-height-4 rider-text-color-purple-600" />
            Verification & Documents
          </h3>
          <span
            className={`rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--756c6c rider-font-size--70785d rider-font-weight-black rider-text-transform-uppercase ${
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
        <div className="rider-children-space-block-2 rider-font-size-">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-padding-2 rider-border-radius--2d786c rider-background-slate-50 rider-dark-theme-background-slate-800-60">
            <span className="rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">Aadhaar Card (Govt ID)</span>
            <span className={`rider-font-weight-bold rider-font-size--70785d ${rider.id_card_front_url ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}`}>
              {rider.id_card_front_url ? "✓ Uploaded" : "Not uploaded"}
            </span>
          </div>
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-padding-2 rider-border-radius--2d786c rider-background-slate-50 rider-dark-theme-background-slate-800-60">
            <span className="rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">Driving License ({rider.driving_license_number || "DL"})</span>
            <span className={`rider-font-weight-bold rider-font-size--70785d ${rider.driving_license_url ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}`}>
              {rider.driving_license_url ? "✓ Uploaded" : "Not uploaded"}
            </span>
          </div>
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-padding-2 rider-border-radius--2d786c rider-background-slate-50 rider-dark-theme-background-slate-800-60">
            <span className="rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">Vehicle RC Smart Card</span>
            <span className={`rider-font-weight-bold rider-font-size--70785d ${rider.rc_document_url ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}`}>
              {rider.rc_document_url ? "✓ Uploaded" : "Not uploaded"}
            </span>
          </div>
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-padding-2 rider-border-radius--2d786c rider-background-slate-50 rider-dark-theme-background-slate-800-60">
            <span className="rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">Payout Destination</span>
            <span className="rider-font-family- rider-font-weight-bold rider-font-size--70785d rider-text-color-purple-600 rider-dark-theme-text-color-purple-400">
              {rider.upi_id || "Bank IMPS"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenKyc}
          className="rider-width-full rider-padding-block-2 rider-background-purple-50 rider-dark-theme-background-purple-950-40 rider-text-color-purple-700 rider-dark-theme-text-color-purple-300 rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-hover-background-purple-100 rider-transition-all rider-border-width-default rider-style-border-purple-200 rider-dark-theme-style-border-purple-800"
        >
          View / Update Full KYC Application
        </button>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          APP PREFERENCES & SOUND SETTINGS
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-4 rider-box-shadow--2d736d rider-children-space-block-2-5 rider-font-size-">
        <h3 className="rider-font-weight-bold rider-font-size- rider-text-color-slate-900 rider-dark-theme-text-color-white rider-text-transform-uppercase rider-letter-spacing-wider">
          Partner App Settings
        </h3>

        <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-padding-block-1">
          <div className="rider-display-flex rider-align-items-center rider-gap-2">
            <Volume2 className="rider-width-4 rider-height-4 rider-text-color-purple-600" />
            <span className="rider-text-color-slate-700 rider-dark-theme-text-color-slate-300">Order Dispatch Chime Sound</span>
          </div>
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`rider-width-10 rider-height-6 rider-border-radius--756c6c rider-transition-colors rider-position-relative ${
              soundEnabled ? "bg-purple-600" : "bg-slate-300 dark:bg-slate-700"
            }`}
          >
            <span
              className={`rider-width-4 rider-height-4 rider-border-radius--756c6c rider-background-white rider-position-absolute rider-inset-top-1 rider-transition-transform ${
                soundEnabled ? "left-5" : "left-1"
              }`}
            />
          </button>
        </div>

        <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-padding-block-1 rider-border-top-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800">
          <div className="rider-display-flex rider-align-items-center rider-gap-2">
            <Languages className="rider-width-4 rider-height-4 rider-text-color-purple-600" />
            <span className="rider-text-color-slate-700 rider-dark-theme-text-color-slate-300">App Language (भाषा)</span>
          </div>
          <div className="rider-display-flex rider-gap-1">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--646564 rider-font-size--70785d rider-font-weight-bold ${
                language === "en" ? "bg-purple-600 text-white" : "text-slate-400"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage("hi")}
              className={`rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--646564 rider-font-size--70785d rider-font-weight-bold ${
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
      <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-4 rider-box-shadow--2d736d rider-children-space-block-3">
        <div className="rider-display-flex rider-align-items-center rider-justify-content-between">
          <h3 className="rider-font-weight-bold rider-font-size- rider-text-color-slate-900 rider-dark-theme-text-color-white rider-text-transform-uppercase rider-letter-spacing-wider rider-display-flex rider-align-items-center rider-gap-1-5">
            <HelpCircle className="rider-width-4 rider-height-4 rider-text-color-purple-600" />
            Fleet Support & Helpline
          </h3>
          <button
            type="button"
            onClick={() => setShowTicketModal(true)}
            className="rider-font-size--70785d rider-font-weight-bold rider-text-color-purple-600 rider-hover-style-underline rider-display-flex rider-align-items-center rider-gap-1"
          >
            <Plus className="rider-width-3-5 rider-height-3-5" />
            Raise Ticket
          </button>
        </div>

        <div className="rider-padding-3 rider-background-purple-50-50 rider-dark-theme-background-purple-950-20 rider-border-width-default rider-style-border-purple-200 rider-dark-theme-style-border-purple-900-40 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-justify-content-between rider-font-size-">
          <div>
            <span className="rider-font-weight-bold rider-text-color-slate-900 rider-dark-theme-text-color-white rider-display-block">24x7 Partner Helpline</span>
            <span className="rider-font-size--70785d rider-text-color-slate-500">Morena Fleet Control Room</span>
          </div>
          <a
            href="tel:+919179945678"
            className="rider-padding-inline-3 rider-padding-block-1-5 rider-background-purple-600 rider-hover-background-purple-700 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-display-flex rider-align-items-center rider-gap-1 rider-box-shadow--2d736d"
          >
            <Phone className="rider-width-3 rider-height-3" />
            Call Now
          </a>
        </div>

        {tickets.length > 0 && (
          <div className="rider-children-space-block-1-5 rider-padding-top-1">
            <span className="rider-font-size--70785d rider-font-weight-bold rider-text-color-slate-400 rider-text-transform-uppercase">Recent Tickets:</span>
            {tickets.slice(0, 3).map((t) => (
              <div
                key={t.id}
                className="rider-padding-2 rider-border-radius--2d786c rider-background-slate-50 rider-dark-theme-background-slate-800-60 rider-display-flex rider-align-items-center rider-justify-content-between rider-font-size- rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700-60"
              >
                <div>
                  <p className="rider-font-weight-bold rider-text-color-slate-900 rider-dark-theme-text-color-white rider-line-height-tight">{t.subject}</p>
                  <span className="rider-font-size--70785d rider-text-color-slate-500">#{t.ticket_number}</span>
                </div>
                <span className="rider-font-size--70785d rider-font-weight-bold rider-text-color-purple-600 rider-dark-theme-text-color-purple-400 rider-text-transform-uppercase">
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
      <div className="rider-padding-top-2">
        {showLogoutConfirm ? (
          <div className="rider-padding-3-5 rider-background-red-500-10 rider-border-width-default rider-style-border-red-500-30 rider-border-radius--32786c rider-text-align- rider-children-space-block-2">
            <p className="rider-font-size- rider-font-weight-bold rider-text-color-red-600 rider-dark-theme-text-color-red-400">
              Confirm Logout from MohallaRider?
            </p>
            <div className="rider-display-flex rider-gap-2 rider-justify-content-center">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="rider-padding-inline-4 rider-padding-block-1-5 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="rider-padding-inline-4 rider-padding-block-1-5 rider-background-red-600 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="rider-width-full rider-padding-block-3 rider-background-slate-100 rider-dark-theme-background-slate-800-80 rider-hover-background-red-50 rider-dark-theme-hover-background-red-950-30 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-hover-text-color-red-600 rider-font-weight-bold rider-border-radius--32786c rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-transition-all"
          >
            <LogOut className="rider-width-4 rider-height-4" />
            <span>Logout Delivery Partner Account</span>
          </button>
        )}
      </div>

      {/* Raise Support Ticket Modal */}
      {showTicketModal && (
        <div className="rider-position-fixed rider-inset-0 rider-stacking-order-50 rider-background-black-70 rider-style-backdrop-blur-sm rider-display-flex rider-align-items-center rider-justify-content-center rider-padding-4">
          <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-maximum-width-sm rider-width-full rider-children-space-block-3-5 rider-box-shadow- rider-position-relative">
            <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-2">
              <h3 className="rider-font-weight-bold rider-font-size--2d736d rider-text-color-slate-900 rider-dark-theme-text-color-white rider-display-flex rider-align-items-center rider-gap-1-5">
                <MessageSquare className="rider-width-4 rider-height-4 rider-text-color-purple-600" />
                Raise Support Ticket
              </h3>
              <button
                type="button"
                onClick={() => setShowTicketModal(false)}
                className="rider-padding-1 rider-text-color-slate-400 rider-hover-text-color-slate-600 rider-border-radius--2d6c67"
              >
                <X className="rider-width-4 rider-height-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="rider-children-space-block-3">
              <div>
                <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                  Issue Category
                </label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="rider-width-full rider-padding-inline-3 rider-padding-block-2 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-focus-outline-none rider-focus-style-border-purple-600"
                >
                  <option value="payout">Payout / Wallet Issue</option>
                  <option value="order_dispute">Order Dispute / Distance Error</option>
                  <option value="app_glitch">App Glitch / GPS Issue</option>
                  <option value="uniform_gear">T-Shirt & Bag Delivery</option>
                </select>
              </div>

              <div>
                <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Surge pay missing for Order #1042"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="rider-width-full rider-padding-inline-3 rider-padding-block-2 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-focus-outline-none rider-focus-style-border-purple-600"
                />
              </div>

              <div>
                <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Provide brief details..."
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  className="rider-width-full rider-padding-inline-3 rider-padding-block-2 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-focus-outline-none rider-focus-style-border-purple-600 rider-style-resize-none"
                />
              </div>

              <div className="rider-display-flex rider-gap-2 rider-padding-top-1">
                <button
                  type="button"
                  onClick={() => setShowTicketModal(false)}
                  className="rider-width-1-3 rider-padding-block-2-5 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTicket}
                  className="rider-width-2-3 rider-padding-block-2-5 rider-background-purple-600 rider-hover-background-purple-700 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-box-shadow--2d6d64 rider-transition-all"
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
