import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { useToast } from "../context/ToastContext";
import { SupportTicket } from "../types/admin";

export interface SupportPageProps {
  initialStatus?: string;
  initialTab?: string;
  initialFilter?: string;
}

export const SupportPage: React.FC<SupportPageProps> = ({ initialStatus }) => {
  const { toast } = useToast();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus || "all");

  // Selected Ticket for Drawer
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newStatus, setNewStatus] = useState("open");
  const [newNotes, setNewNotes] = useState("");

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSupportTickets();
      if (res && res.tickets) {
        setTickets(res.tickets);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load support tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleOpenTicket = (t: SupportTicket) => {
    setSelectedTicket(t);
    setNewStatus(t.status);
    setNewNotes(t.internal_notes || "");
    setDrawerOpen(true);
  };

  const handleSaveTicket = async () => {
    if (!selectedTicket) return;
    try {
      await adminApi.updateSupportTicket(selectedTicket.id, {
        status: newStatus,
        internal_notes: newNotes,
      });
      toast.success("Ticket updated successfully");
      setDrawerOpen(false);
      fetchTickets();
    } catch (err: any) {
      toast.error(err.message || "Failed to update ticket");
    }
  };

  return (
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div>
        <h2 className="admin-heading">Support & Escalations Center</h2>
        <p className="admin-desc admin-margin-top-0-5-15e1b">
          Merchant and customer inquiry handling, verification queries, dispute resolution, and operational notes.
        </p>
      </div>

      <div className="admin-card admin-overflow-hidden-2cd02">
        {loading ? (
          <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading support tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="admin-padding-12-16a58 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">No open support tickets.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-display-block-0214b admin-md-hidden-e477a admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  onClick={() => handleOpenTicket(t)}
                  className="admin-padding-2-7660b admin-sm-p-2-5-5b444 admin-vertical-space-1-5-5a250 admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92 admin-cursor-pointer-34516"
                >
                  <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
                    <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
                      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">
                        <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-11-5px-4563c">{t.ticket_number}</span>
                        <span
                          className={`admin-padding-inline-1-5-45d82 admin-border-radius-07389 admin-font-size-8-5px-68d75 admin-font-bold-69450 admin-uppercase-117ec ${
                            t.priority === "critical"
                              ? "admin-background-rose-100-e0467 admin-dark-bg-rose-950-50-f646c admin-text-color-rose-800-6699d admin-dark-text-rose-300-4947b"
                              : t.priority === "high"
                              ? "admin-background-amber-100-735dd admin-dark-bg-amber-950-50-fd09a admin-text-color-amber-800-5c623 admin-dark-text-amber-300-c2f75"
                              : "admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110"
                          }`}
                        >
                          {t.priority}
                        </span>
                      </div>
                      <div className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-top-0-5-15e1b admin-truncate-f283e">
                        {t.requester_name} · <span className="admin-capitalize-d01a3">{t.requester_type}</span>
                      </div>
                    </div>
                    <StatusBadge status={t.status} size="sm" />
                  </div>

                  <p className="admin-font-size-10-5px-b486a admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-truncate-f283e">
                    {t.subject}
                  </p>

                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-10px-1dc57 admin-padding-top-1-6b7d6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                    <span className="admin-font-size-9px-e0988 admin-text-color-slate-400-8d44c">
                      {new Date(t.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenTicket(t);
                      }}
                      className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-hover-bg-emerald-50-8d177 admin-dark-hover-bg-emerald-950-40-2d04c admin-border-radius-07389 admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-800-1e2c8 admin-cursor-pointer-34516"
                    >
                      Resolve →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="admin-display-none-99d72 admin-md-block-9d60b admin-overflow-x-auto-1384f">
              <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                <thead>
                  <tr className="admin-background-slate-50-f97e9 admin-dark-bg-slate-900-80-96db0 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-10-5px-b486a">
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Ticket ID</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Requester</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Subject</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Priority</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Status</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Created</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">Actions</th>
                  </tr>
                </thead>
                <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                  {tickets.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => handleOpenTicket(t)}
                      className="admin-hover-bg-slate-50-70-94624 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                    >
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{t.ticket_number}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <div className="admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{t.requester_name}</div>
                        <div className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-capitalize-d01a3">{t.requester_type}</div>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-medium-2689f admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-max-width-sm-2472e admin-truncate-f283e">{t.subject}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <span
                          className={`admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-07389 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-uppercase-117ec ${
                            t.priority === "critical"
                              ? "admin-background-rose-100-e0467 admin-dark-bg-rose-950-50-f646c admin-text-color-rose-800-6699d admin-dark-text-rose-300-4947b"
                              : t.priority === "high"
                              ? "admin-background-amber-100-735dd admin-dark-bg-amber-950-50-fd09a admin-text-color-amber-800-5c623 admin-dark-text-amber-300-c2f75"
                              : "admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110"
                          }`}
                        >
                          {t.priority}
                        </span>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <StatusBadge status={t.status} size="sm" />
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-400-8d44c">
                        {new Date(t.created_at).toLocaleDateString()}
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenTicket(t);
                          }}
                          className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-hover-bg-emerald-50-8d177 admin-dark-hover-bg-emerald-950-40-2d04c admin-border-radius-07389 admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-800-1e2c8 admin-cursor-pointer-34516"
                        >
                          Resolve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Ticket Resolution Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedTicket?.ticket_number || "Support Ticket"}
        subtitle={`From ${selectedTicket?.requester_name} (${selectedTicket?.requester_type})`}
        badge={<StatusBadge status={selectedTicket?.status || "open"} />}
        widthClass="max-w-2xl sm:max-w-3xl"
        footer={
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
            <button
              onClick={() => setDrawerOpen(false)}
              className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-text-color-slate-600-2d6fb admin-hover-bg-slate-100-f3653 admin-border-radius-07389 admin-border-ca6bc admin-border-slate-200-52f4d"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveTicket}
              className="admin-padding-inline-4-f0fae admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-white-72a4c admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-border-radius-07389 admin-box-shadow-xs-cef5b"
            >
              Save Resolution Note
            </button>
          </div>
        }
      >
        {selectedTicket && (
          <div className="admin-vertical-space-4-3e7ce admin-font-size-xs-35909">
            <div className="admin-background-white-5e10c admin-padding-4-8e634 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-vertical-space-2-6f7e0">
              <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-font-size-xs-35909">{selectedTicket.subject}</h4>
              <p className="admin-text-color-slate-600-2d6fb admin-leading-relaxed-6b189 admin-background-slate-50-f97e9 admin-padding-3-eb6e8 admin-border-radius-07389 admin-border-ca6bc admin-border-slate-100-e4888">
                {selectedTicket.message}
              </p>
              <div className="admin-text-color-slate-400-8d44c admin-font-size-11px-d058c admin-padding-top-1-6b7d6">
                Contact: <strong>{selectedTicket.requester_contact || "Registered profile"}</strong>
              </div>
            </div>

            <div className="admin-background-white-5e10c admin-padding-4-8e634 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-vertical-space-3-6ed54">
              <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c">
                Resolution Controls
              </h4>
              <div>
                <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">Update Ticket Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-text-color-slate-900-f5f13 admin-font-medium-2689f"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="waiting">Waiting on User</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">
                  Internal Administrative Note
                </label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Document the resolution or instructions given..."
                  className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-text-color-slate-900-f5f13"
                />
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
