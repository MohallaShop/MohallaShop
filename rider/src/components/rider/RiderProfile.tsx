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
import type { Rider, RiderSupportTicket } from "@rider/types/rider";
import { logoutRider, createRiderSupportTicket, fetchRiderSupportTickets, triggerRiderSos } from "@rider/lib/riderApi";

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
    <div className="riderriderprofile__container-001">
      {/* ──────────────────────────────────────────────────────────────────────────
          RIDER PROFILE HEADER CARD
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="riderriderprofile__card-001">
        <div className="riderriderprofile__layout-001">
          <div className="riderriderprofile__layout-002">
            {rider.name.charAt(0).toUpperCase()}
          </div>
          <div className="riderriderprofile__container-002">
            <div className="riderriderprofile__layout-003">
              <h2 className="riderriderprofile__heading-001">
                {rider.name}
              </h2>
              {rider.kyc_status === "approved" && (
                <ShieldCheck className="riderriderprofile__shieldcheck-001" />
              )}
            </div>
            <p className="riderriderprofile__copy-001">+91 {rider.phone.replace(/[^0-9]/g, "").slice(-10)}</p>
            <div className="riderriderprofile__layout-004">
              <span className="riderriderprofile__text-001">
                {rider.vehicle_type} ({rider.vehicle_number || "Verified"})
              </span>
              <span className="riderriderprofile__text-002">
                ★ {Number(rider.rating || 0).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="riderriderprofile__layout-005">
          <span className="riderriderprofile__text-003">Partner ID:</span>
          <span className="riderriderprofile__text-004">
            MHL-RDR-{String(rider.id).padStart(4, "0")}
          </span>
        </div>
      </div>

      {ticketSuccess && (
        <div className="riderriderprofile__layout-006">
          <CheckCircle2 className="riderriderprofile__checkcircle2-001" />
          <span>{ticketSuccess}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          GOVT DOCUMENTS & KYC STATUS SECTION
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="riderriderprofile__card-002">
        <div className="riderriderprofile__layout-007">
          <h3 className="riderriderprofile__heading-002">
            <ShieldCheck className="riderriderprofile__shieldcheck-002" />
            Verification & Documents
          </h3>
          <span
            className={`riderriderprofile__status-badge-001 ${
              rider.kyc_status === "approved"
                ? "riderriderprofile__text-005"
                : rider.kyc_status === "rejected"
                ? "riderriderprofile__text-006"
                : "riderriderprofile__text-007"
            }`}
          >
            {rider.kyc_status}
          </span>
        </div>

        {/* 4 Document Status Rows — derived from the URLs stored on the rider record */}
        <div className="riderriderprofile__container-003">
          <div className="riderriderprofile__layout-008">
            <span className="riderriderprofile__text-008">Aadhaar Card (Govt ID)</span>
            <span className={`riderriderprofile__text-009 ${rider.id_card_front_url ? "riderriderprofile__text-010" : "riderriderprofile__text-011"}`}>
              {rider.id_card_front_url ? "✓ Uploaded" : "Not uploaded"}
            </span>
          </div>
          <div className="riderriderprofile__layout-008">
            <span className="riderriderprofile__text-008">Driving License ({rider.driving_license_number || "DL"})</span>
            <span className={`riderriderprofile__text-009 ${rider.driving_license_url ? "riderriderprofile__text-010" : "riderriderprofile__text-011"}`}>
              {rider.driving_license_url ? "✓ Uploaded" : "Not uploaded"}
            </span>
          </div>
          <div className="riderriderprofile__layout-008">
            <span className="riderriderprofile__text-008">Vehicle RC Smart Card</span>
            <span className={`riderriderprofile__text-009 ${rider.rc_document_url ? "riderriderprofile__text-010" : "riderriderprofile__text-011"}`}>
              {rider.rc_document_url ? "✓ Uploaded" : "Not uploaded"}
            </span>
          </div>
          <div className="riderriderprofile__layout-008">
            <span className="riderriderprofile__text-008">Payout Destination</span>
            <span className="riderriderprofile__text-012">
              {rider.upi_id || "Bank IMPS"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenKyc}
          className="riderriderprofile__primary-button-001"
        >
          View / Update Full KYC Application
        </button>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          APP PREFERENCES & SOUND SETTINGS
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="riderriderprofile__card-003">
        <h3 className="riderriderprofile__heading-003">
          Partner App Settings
        </h3>

        <div className="riderriderprofile__layout-009">
          <div className="riderriderprofile__layout-010">
            <Volume2 className="riderriderprofile__volume2-001" />
            <span className="riderriderprofile__text-013">Order Dispatch Chime Sound</span>
          </div>
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`riderriderprofile__action-button-001 ${
              soundEnabled ? "riderriderprofile__primary-button-002" : "riderriderprofile__action-button-002"
            }`}
          >
            <span
              className={`riderriderprofile__status-badge-002 ${
                soundEnabled ? "riderriderprofile__text-014" : "riderriderprofile__text-015"
              }`}
            />
          </button>
        </div>

        <div className="riderriderprofile__layout-011">
          <div className="riderriderprofile__layout-010">
            <Languages className="riderriderprofile__languages-001" />
            <span className="riderriderprofile__text-013">App Language (भाषा)</span>
          </div>
          <div className="riderriderprofile__layout-012">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`riderriderprofile__action-button-003 ${
                language === "en" ? "riderriderprofile__primary-button-003" : "riderriderprofile__action-button-004"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage("hi")}
              className={`riderriderprofile__action-button-003 ${
                language === "hi" ? "riderriderprofile__primary-button-003" : "riderriderprofile__action-button-004"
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
      <div className="riderriderprofile__card-002">
        <div className="riderriderprofile__layout-007">
          <h3 className="riderriderprofile__heading-002">
            <HelpCircle className="riderriderprofile__helpcircle-001" />
            Fleet Support & Helpline
          </h3>
          <button
            type="button"
            onClick={() => setShowTicketModal(true)}
            className="riderriderprofile__primary-button-004"
          >
            <Plus className="riderriderprofile__plus-001" />
            Raise Ticket
          </button>
        </div>

        <div className="riderriderprofile__layout-013">
          <div>
            <span className="riderriderprofile__text-016">24x7 Partner Helpline</span>
            <span className="riderriderprofile__text-017">Morena Fleet Control Room</span>
          </div>
          <a
            href="tel:+919179945678"
            className="riderriderprofile__layout-014"
          >
            <Phone className="riderriderprofile__phone-001" />
            Call Now
          </a>
        </div>

        {tickets.length > 0 && (
          <div className="riderriderprofile__container-004">
            <span className="riderriderprofile__text-018">Recent Tickets:</span>
            {tickets.slice(0, 3).map((t) => (
              <div
                key={t.id}
                className="riderriderprofile__layout-015"
              >
                <div>
                  <p className="riderriderprofile__copy-002">{t.subject}</p>
                  <span className="riderriderprofile__text-017">#{t.ticket_number}</span>
                </div>
                <span className="riderriderprofile__text-019">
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
      <div className="riderriderprofile__container-005">
        {showLogoutConfirm ? (
          <div className="riderriderprofile__container-006">
            <p className="riderriderprofile__copy-003">
              Confirm Logout from MohallaRider?
            </p>
            <div className="riderriderprofile__layout-016">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="riderriderprofile__action-button-005"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="riderriderprofile__danger-button-001"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="riderriderprofile__danger-button-002"
          >
            <LogOut className="riderriderprofile__logout-001" />
            <span>Logout Delivery Partner Account</span>
          </button>
        )}
      </div>

      {/* Raise Support Ticket Modal */}
      {showTicketModal && (
        <div className="riderriderprofile__overlay-001">
          <div className="riderriderprofile__card-004">
            <div className="riderriderprofile__layout-017">
              <h3 className="riderriderprofile__heading-004">
                <MessageSquare className="riderriderprofile__messagesquare-001" />
                Raise Support Ticket
              </h3>
              <button
                type="button"
                onClick={() => setShowTicketModal(false)}
                className="riderriderprofile__action-button-006"
              >
                <X className="riderriderprofile__x-001" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="riderriderprofile__form-001">
              <div>
                <label className="riderriderprofile__field-label-001">
                  Issue Category
                </label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="riderriderprofile__form-field-001"
                >
                  <option value="payout">Payout / Wallet Issue</option>
                  <option value="order_dispute">Order Dispute / Distance Error</option>
                  <option value="app_glitch">App Glitch / GPS Issue</option>
                  <option value="uniform_gear">T-Shirt & Bag Delivery</option>
                </select>
              </div>

              <div>
                <label className="riderriderprofile__field-label-001">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Surge pay missing for Order #1042"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="riderriderprofile__form-field-002"
                />
              </div>

              <div>
                <label className="riderriderprofile__field-label-001">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Provide brief details..."
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  className="riderriderprofile__form-field-003"
                />
              </div>

              <div className="riderriderprofile__layout-018">
                <button
                  type="button"
                  onClick={() => setShowTicketModal(false)}
                  className="riderriderprofile__action-button-007"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTicket}
                  className="riderriderprofile__primary-button-005"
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
