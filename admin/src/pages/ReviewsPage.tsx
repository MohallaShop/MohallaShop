import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
import { AdminReview } from "../types/admin";

export const ReviewsPage: React.FC = () => {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getReviews();
      if (res && res.reviews) {
        setReviews(res.reviews);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleModerate = async (id: number, status: "approved" | "flagged" | "hidden") => {
    try {
      await adminApi.moderateReview(id, status, `Moderated by admin to ${status}`);
      toast.success(`Review marked as ${status}`);
      fetchReviews();
    } catch (err: any) {
      toast.error(err.message || "Failed to moderate review");
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Reviews & Ratings Moderation</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Customer ratings, store feedback moderation, spam filtering, and policy enforcement.
        </p>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No reviews submitted yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Target Store/Product</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Review Feedback</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900">{r.customer_name}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {r.store_name || r.product_name || "General Merchant Store"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center text-amber-500 font-bold">
                        {"★".repeat(r.rating)}
                        <span className="text-slate-400 font-normal ml-1">({r.rating}/5)</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{r.comment || "—"}</td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(r.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {r.status !== "approved" && (
                          <button
                            onClick={() => handleModerate(r.id, "approved")}
                            className="px-2 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded border border-emerald-200 cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        {r.status !== "flagged" && (
                          <button
                            onClick={() => handleModerate(r.id, "flagged")}
                            className="px-2 py-1 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded border border-amber-200 cursor-pointer"
                          >
                            Flag
                          </button>
                        )}
                        {r.status !== "hidden" && (
                          <button
                            onClick={() => handleModerate(r.id, "hidden")}
                            className="px-2 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded border border-rose-200 cursor-pointer"
                          >
                            Hide
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
