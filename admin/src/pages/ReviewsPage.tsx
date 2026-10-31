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
    <div className="admin-reviews-page__section-2e2638b">
      <div>
        <h2 className="admin-heading">Reviews & Ratings Moderation</h2>
        <p className="admin-reviews-page__body-text-7381496 admin-desc">
          Customer ratings, store feedback moderation, spam filtering, and policy enforcement.
        </p>
      </div>

      <div className="admin-reviews-page__section-2f1a99c admin-card">
        {loading ? (
          <div className="admin-reviews-page__section-330b206">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="admin-reviews-page__section-95718cd">No reviews submitted yet.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-reviews-page__section-11275c5">
              {reviews.map((r) => (
                <div key={r.id} className="admin-reviews-page__section-2f4cef4">
                  <div className="admin-reviews-page__layout-314880a">
                    <div className="admin-reviews-page__section-26e12af">
                      <div className="admin-reviews-page__section-57de829">{r.customer_name}</div>
                      <div className="admin-reviews-page__section-e9ddd11">
                        {r.store_name || r.product_name || "General Merchant Store"}
                      </div>
                    </div>
                    <div className="admin-reviews-page__layout-daeaf82">
                      <span className="admin-reviews-page__text-dbbb17b">★ {r.rating}</span>
                      <StatusBadge status={r.status} size="sm" />
                    </div>
                  </div>

                  <p className="admin-reviews-page__body-text-936596c">
                    {r.comment || "No comment provided."}
                  </p>

                  <div className="admin-reviews-page__layout-b627fdb">
                    <span className="admin-reviews-page__text-ce270d1">
                      {new Date(r.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </span>
                    <div className="admin-reviews-page__layout-991f5ba">
                      {r.status !== "approved" && (
                        <button
                          onClick={() => handleModerate(r.id, "approved")}
                          className="admin-reviews-page__action-3d9864f"
                        >
                          Approve
                        </button>
                      )}
                      {r.status !== "flagged" && (
                        <button
                          onClick={() => handleModerate(r.id, "flagged")}
                          className="admin-reviews-page__action-86a2722"
                        >
                          Flag
                        </button>
                      )}
                      {r.status !== "hidden" && (
                        <button
                          onClick={() => handleModerate(r.id, "hidden")}
                          className="admin-reviews-page__action-7842aa8"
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
            <div className="admin-reviews-page__section-d94ee98">
              <table className="admin-reviews-page__table-d032166">
                <thead>
                  <tr className="admin-reviews-page__row-24288ef">
                    <th className="admin-reviews-page__column-heading-b1c79d0">Customer</th>
                    <th className="admin-reviews-page__column-heading-b1c79d0">Target Store/Product</th>
                    <th className="admin-reviews-page__column-heading-b1c79d0">Rating</th>
                    <th className="admin-reviews-page__column-heading-b1c79d0">Review Feedback</th>
                    <th className="admin-reviews-page__column-heading-b1c79d0">Date</th>
                    <th className="admin-reviews-page__column-heading-b1c79d0">Status</th>
                    <th className="admin-reviews-page__column-heading-b7ecfeb">Moderation</th>
                  </tr>
                </thead>
                <tbody className="admin-reviews-page__tbody-9157be7">
                  {reviews.map((r) => (
                    <tr key={r.id} className="admin-reviews-page__row-c05f9f4">
                      <td className="admin-reviews-page__cell-4090e61">{r.customer_name}</td>
                      <td className="admin-reviews-page__cell-80dbdd4">
                        {r.store_name || r.product_name || "General Merchant Store"}
                      </td>
                      <td className="admin-reviews-page__cell-7100571">
                        <div className="admin-reviews-page__layout-4da3017">
                          {"★".repeat(r.rating)}
                          <span className="admin-reviews-page__text-92b0da8">({r.rating}/5)</span>
                        </div>
                      </td>
                      <td className="admin-reviews-page__cell-76ae1a1">{r.comment || "—"}</td>
                      <td className="admin-reviews-page__cell-0110063">
                        {new Date(r.created_at).toLocaleDateString()}
                      </td>
                      <td className="admin-reviews-page__cell-7100571">
                        <StatusBadge status={r.status} size="sm" />
                      </td>
                      <td className="admin-reviews-page__cell-59aa5ea">
                        <div className="admin-reviews-page__layout-23587ce">
                          {r.status !== "approved" && (
                            <button
                              onClick={() => handleModerate(r.id, "approved")}
                              className="admin-reviews-page__action-21a6509"
                            >
                              Approve
                            </button>
                          )}
                          {r.status !== "flagged" && (
                            <button
                              onClick={() => handleModerate(r.id, "flagged")}
                              className="admin-reviews-page__action-8285a9c"
                            >
                              Flag
                            </button>
                          )}
                          {r.status !== "hidden" && (
                            <button
                              onClick={() => handleModerate(r.id, "hidden")}
                              className="admin-reviews-page__action-1a93943"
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
