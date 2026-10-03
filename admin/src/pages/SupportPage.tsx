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
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">Support & Escalations Center</h2>
        <p className="admin-desc mt-0.5">
          Merchant and customer inquiry handling, verification queries, dispute resolution, and operational notes.
        </p>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading support tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No open support tickets.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  onClick={() => handleOpenTicket(t)}
                  className="p-2 sm:p-2.5 space-y-1.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-slate-900 dark:text-white text-[11.5px]">{t.ticket_number}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[8.5px] font-bold uppercase ${
                            t.priority === "critical"
                              ? "bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300"
                              : t.priority === "high"
                              ? "bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {t.priority}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {t.requester_name} · <span className="capitalize">{t.requester_type}</span>
                      </div>
                    </div>
                    <StatusBadge status={t.status} size="sm" />
                  </div>

                  <p className="text-[10.5px] text-slate-700 dark:text-slate-300 truncate">
                    {t.subject}
                  </p>

                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[9px] text-slate-400">
                      {new Date(t.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenTicket(t);
                      }}
                      className="px-2 py-0.5 text-[9.5px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded border border-emerald-200 dark:border-emerald-800 cursor-pointer"
                    >
                      Resolve →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
                    <th className="px-3.5 py-2.5">Ticket ID</th>
                    <th className="px-3.5 py-2.5">Requester</th>
                    <th className="px-3.5 py-2.5">Subject</th>
                    <th className="px-3.5 py-2.5">Priority</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5">Created</th>
                    <th className="px-3.5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                  {tickets.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => handleOpenTicket(t)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <td className="px-3.5 py-2.5 font-mono font-bold text-slate-900 dark:text-white">{t.ticket_number}</td>
                      <td className="px-3.5 py-2.5">
                        <div className="font-semibold text-slate-900 dark:text-white">{t.requester_name}</div>
                        <div className="text-[10px] text-slate-400 capitalize">{t.requester_type}</div>
                      </td>
                      <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200 max-w-sm truncate">{t.subject}</td>
                      <td className="px-3.5 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            t.priority === "critical"
                              ? "bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300"
                              : t.priority === "high"
                              ? "bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {t.priority}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <StatusBadge status={t.status} size="sm" />
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-400">
                        {new Date(t.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenTicket(t);
                          }}
                          className="px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded border border-emerald-200 dark:border-emerald-800 cursor-pointer"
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
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDrawerOpen(false)}
              className="px-3.5 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded border border-slate-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveTicket}
              className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded shadow-xs"
            >
              Save Resolution Note
            </button>
          </div>
        }
      >
        {selectedTicket && (
          <div className="space-y-4 text-xs">
            <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
              <h4 className="font-bold text-slate-900 text-xs">{selectedTicket.subject}</h4>
              <p className="text-slate-600 leading-relaxed bg-slate-50 p-3 rounded border border-slate-100">
                {selectedTicket.message}
              </p>
              <div className="text-slate-400 text-[11px] pt-1">
                Contact: <strong>{selectedTicket.requester_contact || "Registered profile"}</strong>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Resolution Controls
              </h4>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Update Ticket Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900 font-medium"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="waiting">Waiting on User</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Internal Administrative Note
                </label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Document the resolution or instructions given..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900"
                />
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
