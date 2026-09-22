import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { useToast } from "../context/ToastContext";
import { SupportTicket } from "../types/admin";

export const SupportPage: React.FC = () => {
  const { toast } = useToast();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);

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
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Support & Escalations Center</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Merchant and customer inquiry handling, verification queries, dispute resolution, and operational notes.
        </p>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading support tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No open support tickets.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="px-4 py-3">Ticket ID</th>
                  <th className="px-4 py-3">Requester</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {tickets.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => handleOpenTicket(t)}
                    className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{t.ticket_number}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{t.requester_name}</div>
                      <div className="text-[11px] text-slate-400 capitalize">{t.requester_type}</div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800 max-w-sm truncate">{t.subject}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                          t.priority === "critical"
                            ? "bg-rose-100 text-rose-800"
                            : t.priority === "high"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {t.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.status} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(t.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenTicket(t);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded border border-emerald-200 cursor-pointer"
                      >
                        Resolve
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ticket Resolution Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedTicket?.ticket_number || "Support Ticket"}
        subtitle={`From ${selectedTicket?.requester_name} (${selectedTicket?.requester_type})`}
        badge={<StatusBadge status={selectedTicket?.status || "open"} />}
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
