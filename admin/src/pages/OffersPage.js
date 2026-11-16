import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
export const OffersPage = ({ initialAction }) => {
    const { toast } = useToast();
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(initialAction === "create");
    const [editingOffer, setEditingOffer] = useState(null);
    // Form states
    const [code, setCode] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [discountType, setDiscountType] = useState("percentage");
    const [discountValue, setDiscountValue] = useState(10);
    const [minOrder, setMinOrder] = useState(99);
    const [maxDiscount, setMaxDiscount] = useState(100);
    const fetchOffers = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getOffers();
            if (res && res.offers) {
                setOffers(res.offers);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load offers");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchOffers();
    }, []);
    const handleOpenCreate = () => {
        setEditingOffer(null);
        setCode("");
        setTitle("");
        setDescription("");
        setDiscountType("percentage");
        setDiscountValue(10);
        setMinOrder(99);
        setMaxDiscount(100);
        setShowModal(true);
    };
    const handleOpenEdit = (o) => {
        setEditingOffer(o);
        setCode(o.code);
        setTitle(o.title);
        setDescription(o.description || "");
        setDiscountType(o.discount_type);
        setDiscountValue(o.discount_value);
        setMinOrder(o.min_order);
        setMaxDiscount(o.max_discount || 100);
        setShowModal(true);
    };
    const handleSave = async (e) => {
        e.preventDefault();
        if (!code.trim() || !title.trim() || discountValue <= 0)
            return;
        try {
            if (editingOffer) {
                await adminApi.updateOffer(editingOffer.id, {
                    code: code.trim().toUpperCase(),
                    title: title.trim(),
                    description: description.trim(),
                    discount_type: discountType,
                    discount_value: discountValue,
                    min_order: minOrder,
                    max_discount: maxDiscount,
                });
                toast.success("Offer updated successfully");
            }
            else {
                await adminApi.createOffer({
                    code: code.trim().toUpperCase(),
                    title: title.trim(),
                    description: description.trim(),
                    discount_type: discountType,
                    discount_value: discountValue,
                    min_order: minOrder,
                    max_discount: maxDiscount,
                });
                toast.success("Promotional offer launched");
            }
            setShowModal(false);
            fetchOffers();
        }
        catch (err) {
            toast.error(err.message || "Operation failed");
        }
    };
    const handleToggleActive = async (o) => {
        try {
            await adminApi.updateOffer(o.id, { is_active: o.is_active === 1 ? 0 : 1 });
            toast.success(`Offer ${o.is_active === 1 ? "deactivated" : "activated"}`);
            fetchOffers();
        }
        catch (err) {
            toast.error(err.message || "Failed to update offer state");
        }
    };
    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to permanently delete this offer?"))
            return;
        try {
            await adminApi.deleteOffer(id);
            toast.success("Offer deleted");
            fetchOffers();
        }
        catch (err) {
            toast.error(err.message || "Failed to delete offer");
        }
    };
    return (_jsxs("div", { className: "admin-offers-page__section-a55dccf", children: [_jsxs("div", { className: "admin-offers-page__layout-9bafd69", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Offers & Promotions" }), _jsx("p", { className: "admin-offers-page__body-text-83a99e7 admin-desc", children: "Platform promotional coupons, discount rules, minimum order caps, and schedules." })] }), _jsx("button", { onClick: handleOpenCreate, className: "admin-offers-page__action-d05ae15 admin-btn-action", children: "+ Create New Promo Code" })] }), _jsx("div", { className: "admin-offers-page__section-1bbe72d admin-card", children: loading ? (_jsx("div", { className: "admin-offers-page__section-22b46a9", children: "Loading offers..." })) : offers.length === 0 ? (_jsx("div", { className: "admin-offers-page__section-9363b6c", children: "No promotional campaigns active yet. Create one to get started." })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "admin-offers-page__section-5969af4", children: offers.map((o) => (_jsxs("div", { className: "admin-offers-page__section-5050a3e", children: [_jsxs("div", { className: "admin-offers-page__layout-53f1ceb", children: [_jsxs("div", { className: "admin-offers-page__section-4ad4c54", children: [_jsxs("div", { className: "admin-offers-page__layout-942dfa8", children: [_jsx("span", { className: "admin-offers-page__text-2b72935", children: o.code }), _jsx("span", { className: "admin-offers-page__text-38588cf", children: o.title })] }), _jsxs("div", { className: "admin-offers-page__section-0390a43", children: [o.discount_type === "percentage" ? `${o.discount_value}% OFF` : `₹${o.discount_value} FLAT OFF`, o.max_discount && ` (up to ₹${o.max_discount})`, " \u00B7 Min \u20B9", o.min_order] })] }), _jsx(StatusBadge, { status: o.is_active === 1 ? "active" : "inactive", size: "sm" })] }), _jsxs("div", { className: "admin-offers-page__layout-c517d2f", children: [_jsxs("span", { className: "admin-offers-page__text-c9088f5", children: [o.usage_count ?? 0, " redeemed"] }), _jsxs("div", { className: "admin-offers-page__layout-942dfa8", children: [_jsx("button", { onClick: () => handleToggleActive(o), className: `admin-offers-page__action-add03db ${o.is_active === 1
                                                            ? "admin-offers-page__action-ab25197"
                                                            : "admin-offers-page__action-bf91f39"}`, children: o.is_active === 1 ? "Disable" : "Enable" }), _jsx("button", { onClick: () => handleOpenEdit(o), className: "admin-offers-page__action-4e060a7", children: "Edit" }), _jsx("button", { onClick: () => handleDelete(o.id), className: "admin-offers-page__action-e919e65", children: "Delete" })] })] })] }, o.id))) }), _jsx("div", { className: "admin-offers-page__section-97c4884", children: _jsxs("table", { className: "admin-offers-page__table-0bf6b22", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-offers-page__row-f3d569c", children: [_jsx("th", { className: "admin-offers-page__column-heading-f49ede1", children: "Code & Campaign" }), _jsx("th", { className: "admin-offers-page__column-heading-f49ede1", children: "Discount Type" }), _jsx("th", { className: "admin-offers-page__column-heading-f49ede1", children: "Value" }), _jsx("th", { className: "admin-offers-page__column-heading-f49ede1", children: "Min Order" }), _jsx("th", { className: "admin-offers-page__column-heading-f49ede1", children: "Usage Count" }), _jsx("th", { className: "admin-offers-page__column-heading-f49ede1", children: "Status" }), _jsx("th", { className: "admin-offers-page__column-heading-9f9c370", children: "Actions" })] }) }), _jsx("tbody", { className: "admin-offers-page__tbody-efa89d9", children: offers.map((o) => (_jsxs("tr", { className: "admin-offers-page__row-321426a", children: [_jsx("td", { className: "admin-offers-page__cell-fb30df0", children: _jsxs("div", { className: "admin-offers-page__layout-30d82ad", children: [_jsx("span", { className: "admin-offers-page__text-0c75aea", children: o.code }), _jsx("div", { className: "admin-offers-page__section-e42dd78", children: o.title })] }) }), _jsx("td", { className: "admin-offers-page__cell-68e90fc", children: o.discount_type }), _jsxs("td", { className: "admin-offers-page__cell-09cb1e0", children: [o.discount_type === "percentage" ? `${o.discount_value}%` : `₹${o.discount_value}`, o.max_discount && _jsxs("span", { className: "admin-offers-page__text-cb024fa", children: ["(up to \u20B9", o.max_discount, ")"] })] }), _jsxs("td", { className: "admin-offers-page__cell-06e5f00", children: ["\u20B9", o.min_order] }), _jsxs("td", { className: "admin-offers-page__cell-30a647b", children: [o.usage_count ?? 0, " redeemed"] }), _jsx("td", { className: "admin-offers-page__cell-fb30df0", children: _jsx(StatusBadge, { status: o.is_active === 1 ? "active" : "inactive", size: "sm" }) }), _jsx("td", { className: "admin-offers-page__cell-b8a441f", children: _jsxs("div", { className: "admin-offers-page__layout-39ec64f", children: [_jsx("button", { onClick: () => handleToggleActive(o), className: `admin-offers-page__action-339d009 ${o.is_active === 1
                                                                    ? "admin-offers-page__action-ab25197"
                                                                    : "admin-offers-page__action-bf91f39"}`, children: o.is_active === 1 ? "Disable" : "Enable" }), _jsx("button", { onClick: () => handleOpenEdit(o), className: "admin-offers-page__action-81784be", children: "Edit" }), _jsx("button", { onClick: () => handleDelete(o.id), className: "admin-offers-page__action-da4772f", children: "Delete" })] }) })] }, o.id))) })] }) })] })) }), showModal && (_jsx("div", { className: "admin-offers-page__layout-2d4a901", children: _jsxs("div", { className: "admin-offers-page__panel-63e6ab2", children: [_jsxs("div", { className: "admin-offers-page__layout-98b2d8f", children: [_jsx("h3", { className: "admin-offers-page__heading-e685a52", children: editingOffer ? "Edit Promotional Code" : "Create Promotional Code" }), _jsx("button", { onClick: () => setShowModal(false), className: "admin-offers-page__action-0fff2c2", children: "\u2715" })] }), _jsxs("form", { onSubmit: handleSave, className: "admin-offers-page__form-3f28071", children: [_jsxs("div", { className: "admin-offers-page__layout-6c21391", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-offers-page__field-label-62e199a", children: "Coupon Code *" }), _jsx("input", { type: "text", value: code, onChange: (e) => setCode(e.target.value.toUpperCase()), required: true, placeholder: "e.g. MOHALLA20", className: "admin-offers-page__field-b9dd02d" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-offers-page__field-label-62e199a", children: "Discount Type" }), _jsxs("select", { value: discountType, onChange: (e) => setDiscountType(e.target.value), className: "admin-offers-page__field-d85e1b5", children: [_jsx("option", { value: "percentage", children: "Percentage (%)" }), _jsx("option", { value: "fixed", children: "Flat Amount (\u20B9)" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-offers-page__field-label-62e199a", children: "Campaign Title *" }), _jsx("input", { type: "text", value: title, onChange: (e) => setTitle(e.target.value), required: true, placeholder: "e.g. 20% Off on First Grocery Order", className: "admin-offers-page__field-09fe8c5" })] }), _jsxs("div", { className: "admin-offers-page__layout-354ee1f", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-offers-page__field-label-62e199a", children: "Value *" }), _jsx("input", { type: "number", value: discountValue, onChange: (e) => setDiscountValue(Number(e.target.value)), required: true, className: "admin-offers-page__field-d521fc3" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-offers-page__field-label-62e199a", children: "Min Order (\u20B9)" }), _jsx("input", { type: "number", value: minOrder, onChange: (e) => setMinOrder(Number(e.target.value)), className: "admin-offers-page__field-09fe8c5" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-offers-page__field-label-62e199a", children: "Max Cap (\u20B9)" }), _jsx("input", { type: "number", value: maxDiscount, onChange: (e) => setMaxDiscount(Number(e.target.value)), className: "admin-offers-page__field-09fe8c5" })] })] }), _jsxs("div", { className: "admin-offers-page__layout-cfc9747", children: [_jsx("button", { type: "button", onClick: () => setShowModal(false), className: "admin-offers-page__action-b1a7776", children: "Cancel" }), _jsx("button", { type: "submit", className: "admin-offers-page__action-3694aec", children: editingOffer ? "Save Changes" : "Create Code" })] })] })] }) }))] }));
};
