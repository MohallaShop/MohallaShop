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
    <div className="admin-support-page__section-b10d3e2">
      <div>
        <h2 className="admin-heading">Support & Escalations Center</h2>
        <p className="admin-support-page__body-text-1719cf3 admin-desc">
          Merchant and customer inquiry handling, verification queries, dispute resolution, and operational notes.
        </p>
      </div>

      <div className="admin-support-page__section-06a6ff7 admin-card">
        {loading ? (
          <div className="admin-support-page__section-03c4d28">Loading support tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="admin-support-page__section-819d844">No open support tickets.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-support-page__section-14f1b04">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  onClick={() => handleOpenTicket(t)}
                  className="admin-support-page__section-848b39f"
                >
                  <div className="admin-support-page__layout-1767a07">
                    <div className="admin-support-page__section-91cd4a9">
                      <div className="admin-support-page__layout-47d27d2">
                        <span className="admin-support-page__text-9e940e3">{t.ticket_number}</span>
                        <span
                          className={`admin-support-page__text-a8d7c54 ${
                            t.priority === "critical"
                              ? "admin-support-page__text-1ebc780"
                              : t.priority === "high"
                              ? "admin-support-page__text-90936cf"
                              : "admin-support-page__text-56cc8c1"
                          }`}
                        >
                          {t.priority}
                        </span>
                      </div>
                      <div className="admin-support-page__section-2f0084e">
                        {t.requester_name} · <span className="admin-support-page__text-cc35a22">{t.requester_type}</span>
                      </div>
                    </div>
                    <StatusBadge status={t.status} size="sm" />
                  </div>

                  <p className="admin-support-page__body-text-88e7502">
                    {t.subject}
                  </p>

                  <div className="admin-support-page__layout-6fa141f">
                    <span className="admin-support-page__text-360ec53">
                      {new Date(t.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenTicket(t);
                      }}
                      className="admin-support-page__action-146a862"
                    >
                      Resolve →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="admin-support-page__section-457515b">
              <table className="admin-support-page__table-8ca3651">
                <thead>
                  <tr className="admin-support-page__row-c099f56">
                    <th className="admin-support-page__column-heading-1a86512">Ticket ID</th>
                    <th className="admin-support-page__column-heading-1a86512">Requester</th>
                    <th className="admin-support-page__column-heading-1a86512">Subject</th>
                    <th className="admin-support-page__column-heading-1a86512">Priority</th>
                    <th className="admin-support-page__column-heading-1a86512">Status</th>
                    <th className="admin-support-page__column-heading-1a86512">Created</th>
                    <th className="admin-support-page__column-heading-2531705">Actions</th>
                  </tr>
                </thead>
                <tbody className="admin-support-page__tbody-d45ccff">
                  {tickets.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => handleOpenTicket(t)}
                      className="admin-support-page__row-73658cf"
                    >
                      <td className="admin-support-page__cell-17891e2">{t.ticket_number}</td>
                      <td className="admin-support-page__cell-75c93b8">
                        <div className="admin-support-page__section-0483905">{t.requester_name}</div>
                        <div className="admin-support-page__section-c4f1ac2">{t.requester_type}</div>
                      </td>
                      <td className="admin-support-page__cell-4867401">{t.subject}</td>
                      <td className="admin-support-page__cell-75c93b8">
                        <span
                          className={`admin-support-page__text-f4f9788 ${
                            t.priority === "critical"
                              ? "admin-support-page__text-1ebc780"
                              : t.priority === "high"
                              ? "admin-support-page__text-90936cf"
                              : "admin-support-page__text-56cc8c1"
                          }`}
                        >
                          {t.priority}
                        </span>
                      </td>
                      <td className="admin-support-page__cell-75c93b8">
                        <StatusBadge status={t.status} size="sm" />
                      </td>
                      <td className="admin-support-page__cell-f3695e0">
                        {new Date(t.created_at).toLocaleDateString()}
                      </td>
                      <td className="admin-support-page__cell-1d5252c">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenTicket(t);
                          }}
                          className="admin-support-page__action-d506144"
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
        widthClass="admin-support-page__drawer-width-558c36a"
        footer={
          <div className="admin-support-page__layout-c5290c6">
            <button
              onClick={() => setDrawerOpen(false)}
              className="admin-support-page__action-2a45e4a"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveTicket}
              className="admin-support-page__action-7c35117"
            >
              Save Resolution Note
            </button>
          </div>
        }
      >
        {selectedTicket && (
          <div className="admin-support-page__section-f93ae7c">
            <div className="admin-support-page__panel-445b2c6">
              <h4 className="admin-support-page__heading-9c36c1c">{selectedTicket.subject}</h4>
              <p className="admin-support-page__body-text-09e1191">
                {selectedTicket.message}
              </p>
              <div className="admin-support-page__section-2c382c4">
                Contact: <strong>{selectedTicket.requester_contact || "Registered profile"}</strong>
              </div>
            </div>

            <div className="admin-support-page__panel-2daad8d">
              <h4 className="admin-support-page__heading-9e12ee8">
                Resolution Controls
              </h4>
              <div>
                <label className="admin-support-page__field-label-58bb17c">Update Ticket Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="admin-support-page__field-6df880c"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="waiting">Waiting on User</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="admin-support-page__field-label-58bb17c">
                  Internal Administrative Note
                </label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Document the resolution or instructions given..."
                  className="admin-support-page__field-fc88699"
                />
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
