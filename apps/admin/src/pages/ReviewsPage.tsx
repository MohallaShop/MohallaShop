import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
import { AdminReview } from "../types/admin";

export interface ReviewsPageProps {
  initialStatus?: string;
  initialType?: string;
}

export const ReviewsPage: React.FC<ReviewsPageProps> = () => {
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
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">Reviews & Ratings Moderation</h2>
        <p className="admin-desc mt-0.5">
          Customer ratings, store feedback moderation, spam filtering, and policy enforcement.
        </p>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No reviews submitted yet.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {reviews.map((r) => (
                <div key={r.id} className="p-2 sm:p-2.5 space-y-1.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-slate-900 dark:text-white text-[12px] truncate">{r.customer_name}</div>
                      <div className="text-[9.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {r.store_name || r.product_name || "General Merchant Store"}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-amber-500 text-xs font-bold">★ {r.rating}</span>
                      <StatusBadge status={r.status} size="sm" />
                    </div>
                  </div>

                  <p className="text-[10.5px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {r.comment || "No comment provided."}
                  </p>

                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[9px] text-slate-400">
                      {new Date(r.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {r.status !== "approved" && (
                        <button
                          onClick={() => handleModerate(r.id, "approved")}
                          className="px-2 py-0.5 text-[9.5px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 rounded border border-emerald-200 dark:border-emerald-900/60 cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {r.status !== "flagged" && (
                        <button
                          onClick={() => handleModerate(r.id, "flagged")}
                          className="px-2 py-0.5 text-[9.5px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 rounded border border-amber-200 dark:border-amber-900/60 cursor-pointer"
                        >
                          Flag
                        </button>
                      )}
                      {r.status !== "hidden" && (
                        <button
                          onClick={() => handleModerate(r.id, "hidden")}
                          className="px-2 py-0.5 text-[9.5px] font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 rounded border border-rose-200 dark:border-rose-900/60 cursor-pointer"
                        >
                          Hide
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
                    <th className="px-3.5 py-2.5">Customer</th>
                    <th className="px-3.5 py-2.5">Target Store/Product</th>
                    <th className="px-3.5 py-2.5">Rating</th>
                    <th className="px-3.5 py-2.5">Review Feedback</th>
                    <th className="px-3.5 py-2.5">Date</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                  {reviews.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-white">{r.customer_name}</td>
                      <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-300">
                        {r.store_name || r.product_name || "General Merchant Store"}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="flex items-center text-amber-500 font-bold">
                          {"★".repeat(r.rating)}
                          <span className="text-slate-400 font-normal ml-1 text-[11px]">({r.rating}/5)</span>
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300 max-w-xs truncate">{r.comment || "—"}</td>
                      <td className="px-3.5 py-2.5 text-slate-400">
                        {new Date(r.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <StatusBadge status={r.status} size="sm" />
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {r.status !== "approved" && (
                            <button
                              onClick={() => handleModerate(r.id, "approved")}
                              className="px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 rounded border border-emerald-200 dark:border-emerald-900/60 cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          {r.status !== "flagged" && (
                            <button
                              onClick={() => handleModerate(r.id, "flagged")}
                              className="px-2 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 rounded border border-amber-200 dark:border-amber-900/60 cursor-pointer"
                            >
                              Flag
                            </button>
                          )}
                          {r.status !== "hidden" && (
                            <button
                              onClick={() => handleModerate(r.id, "hidden")}
                              className="px-2 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 rounded border border-rose-200 dark:border-rose-900/60 cursor-pointer"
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
          </>
        )}
      </div>
    </div>
  );
};
