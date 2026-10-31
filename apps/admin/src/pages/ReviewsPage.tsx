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
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div>
        <h2 className="admin-heading">Reviews & Ratings Moderation</h2>
        <p className="admin-desc admin-margin-top-0-5-15e1b">
          Customer ratings, store feedback moderation, spam filtering, and policy enforcement.
        </p>
      </div>

      <div className="admin-card admin-overflow-hidden-2cd02">
        {loading ? (
          <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="admin-padding-12-16a58 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">No reviews submitted yet.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-display-block-0214b admin-md-hidden-e477a admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
              {reviews.map((r) => (
                <div key={r.id} className="admin-padding-2-7660b admin-sm-p-2-5-5b444 admin-vertical-space-1-5-5a250 admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                  <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
                    <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
                      <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-12px-69cdf admin-truncate-f283e">{r.customer_name}</div>
                      <div className="admin-font-size-9-5px-0a1f8 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e admin-margin-top-0-5-15e1b">
                        {r.store_name || r.product_name || "General Merchant Store"}
                      </div>
                    </div>
                    <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-shrink-0-012fb">
                      <span className="admin-text-color-amber-500-1dd48 admin-font-size-xs-35909 admin-font-bold-69450">★ {r.rating}</span>
                      <StatusBadge status={r.status} size="sm" />
                    </div>
                  </div>

                  <p className="admin-font-size-10-5px-b486a admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-line-clamp-2-054cb admin-leading-relaxed-6b189">
                    {r.comment || "No comment provided."}
                  </p>

                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-10px-1dc57 admin-padding-top-1-6b7d6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                    <span className="admin-font-size-9px-e0988 admin-text-color-slate-400-8d44c">
                      {new Date(r.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </span>
                    <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">
                      {r.status !== "approved" && (
                        <button
                          onClick={() => handleModerate(r.id, "approved")}
                          className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-hover-bg-emerald-100-8c8cc admin-border-radius-07389 admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-900-60-a379e admin-cursor-pointer-34516"
                        >
                          Approve
                        </button>
                      )}
                      {r.status !== "flagged" && (
                        <button
                          onClick={() => handleModerate(r.id, "flagged")}
                          className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-amber-700-85d79 admin-dark-text-amber-300-c2f75 admin-background-amber-50-67d22 admin-dark-bg-amber-950-40-2c252 admin-hover-bg-amber-100-fab25 admin-border-radius-07389 admin-border-ca6bc admin-border-amber-200-97f24 admin-dark-border-amber-900-60-24502 admin-cursor-pointer-34516"
                        >
                          Flag
                        </button>
                      )}
                      {r.status !== "hidden" && (
                        <button
                          onClick={() => handleModerate(r.id, "hidden")}
                          className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-rose-700-b5442 admin-dark-text-rose-300-4947b admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-hover-bg-rose-100-c29b4 admin-border-radius-07389 admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-900-60-b5ef6 admin-cursor-pointer-34516"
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
            <div className="admin-display-none-99d72 admin-md-block-9d60b admin-overflow-x-auto-1384f">
              <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                <thead>
                  <tr className="admin-background-slate-50-f97e9 admin-dark-bg-slate-900-80-96db0 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-10-5px-b486a">
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Customer</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Target Store/Product</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Rating</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Review Feedback</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Date</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Status</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">Moderation</th>
                  </tr>
                </thead>
                <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                  {reviews.map((r) => (
                    <tr key={r.id} className="admin-hover-bg-slate-50-70-94624 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{r.customer_name}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">
                        {r.store_name || r.product_name || "General Merchant Store"}
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-text-color-amber-500-1dd48 admin-font-bold-69450">
                          {"★".repeat(r.rating)}
                          <span className="admin-text-color-slate-400-8d44c admin-font-normal-8eceb admin-margin-left-1-f58b0 admin-font-size-11px-d058c">({r.rating}/5)</span>
                        </div>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-max-width-xs-3acf6 admin-truncate-f283e">{r.comment || "—"}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-400-8d44c">
                        {new Date(r.created_at).toLocaleDateString()}
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <StatusBadge status={r.status} size="sm" />
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">
                        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-1-5-58284">
                          {r.status !== "approved" && (
                            <button
                              onClick={() => handleModerate(r.id, "approved")}
                              className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-hover-bg-emerald-100-8c8cc admin-border-radius-07389 admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-900-60-a379e admin-cursor-pointer-34516"
                            >
                              Approve
                            </button>
                          )}
                          {r.status !== "flagged" && (
                            <button
                              onClick={() => handleModerate(r.id, "flagged")}
                              className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-amber-700-85d79 admin-dark-text-amber-300-c2f75 admin-background-amber-50-67d22 admin-dark-bg-amber-950-40-2c252 admin-hover-bg-amber-100-fab25 admin-border-radius-07389 admin-border-ca6bc admin-border-amber-200-97f24 admin-dark-border-amber-900-60-24502 admin-cursor-pointer-34516"
                            >
                              Flag
                            </button>
                          )}
                          {r.status !== "hidden" && (
                            <button
                              onClick={() => handleModerate(r.id, "hidden")}
                              className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-rose-700-b5442 admin-dark-text-rose-300-4947b admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-hover-bg-rose-100-c29b4 admin-border-radius-07389 admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-900-60-b5ef6 admin-cursor-pointer-34516"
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
