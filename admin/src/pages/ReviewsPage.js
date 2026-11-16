import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
export const ReviewsPage = () => {
    const { toast } = useToast();
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const fetchReviews = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getReviews();
            if (res && res.reviews) {
                setReviews(res.reviews);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load reviews");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchReviews();
    }, []);
    const handleModerate = async (id, status) => {
        try {
            await adminApi.moderateReview(id, status, `Moderated by admin to ${status}`);
            toast.success(`Review marked as ${status}`);
            fetchReviews();
        }
        catch (err) {
            toast.error(err.message || "Failed to moderate review");
        }
    };
    return (_jsxs("div", { className: "admin-reviews-page__section-2e2638b", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Reviews & Ratings Moderation" }), _jsx("p", { className: "admin-reviews-page__body-text-7381496 admin-desc", children: "Customer ratings, store feedback moderation, spam filtering, and policy enforcement." })] }), _jsx("div", { className: "admin-reviews-page__section-2f1a99c admin-card", children: loading ? (_jsx("div", { className: "admin-reviews-page__section-330b206", children: "Loading reviews..." })) : reviews.length === 0 ? (_jsx("div", { className: "admin-reviews-page__section-95718cd", children: "No reviews submitted yet." })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "admin-reviews-page__section-11275c5", children: reviews.map((r) => (_jsxs("div", { className: "admin-reviews-page__section-2f4cef4", children: [_jsxs("div", { className: "admin-reviews-page__layout-314880a", children: [_jsxs("div", { className: "admin-reviews-page__section-26e12af", children: [_jsx("div", { className: "admin-reviews-page__section-57de829", children: r.customer_name }), _jsx("div", { className: "admin-reviews-page__section-e9ddd11", children: r.store_name || r.product_name || "General Merchant Store" })] }), _jsxs("div", { className: "admin-reviews-page__layout-daeaf82", children: [_jsxs("span", { className: "admin-reviews-page__text-dbbb17b", children: ["\u2605 ", r.rating] }), _jsx(StatusBadge, { status: r.status, size: "sm" })] })] }), _jsx("p", { className: "admin-reviews-page__body-text-936596c", children: r.comment || "No comment provided." }), _jsxs("div", { className: "admin-reviews-page__layout-b627fdb", children: [_jsx("span", { className: "admin-reviews-page__text-ce270d1", children: new Date(r.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) }), _jsxs("div", { className: "admin-reviews-page__layout-991f5ba", children: [r.status !== "approved" && (_jsx("button", { onClick: () => handleModerate(r.id, "approved"), className: "admin-reviews-page__action-3d9864f", children: "Approve" })), r.status !== "flagged" && (_jsx("button", { onClick: () => handleModerate(r.id, "flagged"), className: "admin-reviews-page__action-86a2722", children: "Flag" })), r.status !== "hidden" && (_jsx("button", { onClick: () => handleModerate(r.id, "hidden"), className: "admin-reviews-page__action-7842aa8", children: "Hide" }))] })] })] }, r.id))) }), _jsx("div", { className: "admin-reviews-page__section-d94ee98", children: _jsxs("table", { className: "admin-reviews-page__table-d032166", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-reviews-page__row-24288ef", children: [_jsx("th", { className: "admin-reviews-page__column-heading-b1c79d0", children: "Customer" }), _jsx("th", { className: "admin-reviews-page__column-heading-b1c79d0", children: "Target Store/Product" }), _jsx("th", { className: "admin-reviews-page__column-heading-b1c79d0", children: "Rating" }), _jsx("th", { className: "admin-reviews-page__column-heading-b1c79d0", children: "Review Feedback" }), _jsx("th", { className: "admin-reviews-page__column-heading-b1c79d0", children: "Date" }), _jsx("th", { className: "admin-reviews-page__column-heading-b1c79d0", children: "Status" }), _jsx("th", { className: "admin-reviews-page__column-heading-b7ecfeb", children: "Moderation" })] }) }), _jsx("tbody", { className: "admin-reviews-page__tbody-9157be7", children: reviews.map((r) => (_jsxs("tr", { className: "admin-reviews-page__row-c05f9f4", children: [_jsx("td", { className: "admin-reviews-page__cell-4090e61", children: r.customer_name }), _jsx("td", { className: "admin-reviews-page__cell-80dbdd4", children: r.store_name || r.product_name || "General Merchant Store" }), _jsx("td", { className: "admin-reviews-page__cell-7100571", children: _jsxs("div", { className: "admin-reviews-page__layout-4da3017", children: ["★".repeat(r.rating), _jsxs("span", { className: "admin-reviews-page__text-92b0da8", children: ["(", r.rating, "/5)"] })] }) }), _jsx("td", { className: "admin-reviews-page__cell-76ae1a1", children: r.comment || "—" }), _jsx("td", { className: "admin-reviews-page__cell-0110063", children: new Date(r.created_at).toLocaleDateString() }), _jsx("td", { className: "admin-reviews-page__cell-7100571", children: _jsx(StatusBadge, { status: r.status, size: "sm" }) }), _jsx("td", { className: "admin-reviews-page__cell-59aa5ea", children: _jsxs("div", { className: "admin-reviews-page__layout-23587ce", children: [r.status !== "approved" && (_jsx("button", { onClick: () => handleModerate(r.id, "approved"), className: "admin-reviews-page__action-21a6509", children: "Approve" })), r.status !== "flagged" && (_jsx("button", { onClick: () => handleModerate(r.id, "flagged"), className: "admin-reviews-page__action-8285a9c", children: "Flag" })), r.status !== "hidden" && (_jsx("button", { onClick: () => handleModerate(r.id, "hidden"), className: "admin-reviews-page__action-1a93943", children: "Hide" }))] }) })] }, r.id))) })] }) })] })) })] }));
};
