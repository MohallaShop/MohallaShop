import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useState } from "react";
const INITIAL_OFFERS = [
    {
        id: "OFF-1",
        name: "Mohalla First Order Welcome",
        code: "MOHALLA50",
        type: "flat",
        discount_value: 50,
        applicable_to: "All Products",
        min_order: 299,
        start_date: "2026-09-01",
        end_date: "2026-10-31",
        status: "active",
    },
    {
        id: "OFF-2",
        name: "Weekly Dal & Staples 10% Off",
        code: "DAL10",
        type: "percentage",
        discount_value: 10,
        applicable_to: "Grocery & Staples",
        min_order: 199,
        start_date: "2026-09-15",
        end_date: "2026-09-30",
        status: "active",
    },
    {
        id: "OFF-3",
        name: "Tea Time Biscuit Combo",
        code: "CHAI20",
        type: "combo",
        discount_value: 20,
        applicable_to: "Snacks & Packaged Food",
        min_order: 149,
        start_date: "2026-09-20",
        end_date: "2026-10-15",
        status: "active",
    },
];
export const SellerOffers = () => {
    const [offers, setOffers] = useState(() => {
        try {
            const stored = localStorage.getItem("MohallShop_seller_offers");
            return stored ? JSON.parse(stored) : INITIAL_OFFERS;
        }
        catch {
            return INITIAL_OFFERS;
        }
    });
    const [activeFilter, setActiveFilter] = useState("all");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    // Form State
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [type, setType] = useState("percentage");
    const [discountValue, setDiscountValue] = useState("10");
    const [applicableTo, setApplicableTo] = useState("All Products");
    const [minOrder, setMinOrder] = useState("199");
    const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
    const [endDate, setEndDate] = useState(new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]);
    const saveOffers = (updated) => {
        setOffers(updated);
        try {
            localStorage.setItem("MohallShop_seller_offers", JSON.stringify(updated));
        }
        catch { }
    };
    const handleToggleStatus = (id) => {
        const updated = offers.map((o) => {
            if (o.id === id) {
                return {
                    ...o,
                    status: (o.status === "active" ? "disabled" : "active"),
                };
            }
            return o;
        });
        saveOffers(updated);
    };
    const handleDelete = (id) => {
        if (window.confirm("Are you sure you want to delete this offer?")) {
            const updated = offers.filter((o) => o.id !== id);
            saveOffers(updated);
        }
    };
    const handleCreateOffer = (e) => {
        e.preventDefault();
        if (!name.trim())
            return;
        const newOffer = {
            id: `OFF-${Date.now()}`,
            name: name.trim(),
            code: code.trim().toUpperCase() || undefined,
            type,
            discount_value: Number(discountValue) || 10,
            applicable_to: applicableTo,
            min_order: Number(minOrder) || 0,
            start_date: startDate,
            end_date: endDate,
            status: "active",
        };
        saveOffers([newOffer, ...offers]);
        setIsCreateModalOpen(false);
        setName("");
        setCode("");
    };
    const filtered = offers.filter((o) => {
        if (activeFilter === "all")
            return true;
        return o.status === activeFilter;
    });
    return (_jsxs("div", { className: "sellerselleroffers__container-001", children: [_jsxs("div", { className: "sellerselleroffers__layout-001", children: [_jsxs("div", { children: [_jsxs("h2", { className: "sellerselleroffers__heading-001", children: ["Promotions & Customer Offers (", offers.length, ")"] }), _jsx("p", { className: "sellerselleroffers__copy-001", children: "Create store discounts, category coupons and combos to increase daily order volume." })] }), _jsxs("button", { type: "button", onClick: () => setIsCreateModalOpen(true), className: "sellerselleroffers__action-button-001", children: [_jsx("span", { children: "\uFF0B" }), " Create New Offer"] })] }), _jsx("div", { className: "sellerselleroffers__layout-002", children: ["all", "active", "scheduled", "expired", "disabled"].map((tab) => (_jsx("button", { type: "button", onClick: () => setActiveFilter(tab), className: `sellerselleroffers__action-button-002 ${activeFilter === tab
                        ? "sellerselleroffers__action-button-003"
                        : "sellerselleroffers__action-button-004"}`, children: tab === "all" ? "All Offers" : tab.charAt(0).toUpperCase() + tab.slice(1) }, tab))) }), _jsx("div", { className: "sellerselleroffers__grid-001", children: filtered.map((offer) => {
                    const isActive = offer.status === "active";
                    return (_jsxs("div", { className: `sellerselleroffers__card-001 ${isActive ? "sellerselleroffers__container-002" : "sellerselleroffers__container-003"}`, children: [_jsxs("div", { children: [_jsxs("div", { className: "sellerselleroffers__layout-003", children: [_jsx("div", { className: "sellerselleroffers__layout-004", children: "\uD83C\uDF89" }), _jsx("span", { className: `sellerselleroffers__status-badge-001 ${offer.status === "active"
                                                    ? "sellerselleroffers__text-001"
                                                    : offer.status === "disabled"
                                                        ? "sellerselleroffers__text-002"
                                                        : "sellerselleroffers__text-003"}`, children: offer.status.toUpperCase() })] }), _jsx("h3", { className: "sellerselleroffers__heading-002", children: offer.name }), offer.code && (_jsx("div", { className: "sellerselleroffers__container-004", children: offer.code })), _jsxs("div", { className: "sellerselleroffers__container-005", children: [_jsxs("div", { className: "sellerselleroffers__layout-005", children: [_jsx("span", { children: "Discount:" }), _jsx("strong", { className: "sellerselleroffers__strong-001", children: offer.type === "percentage" ? `${offer.discount_value}% OFF` : `₹${offer.discount_value} OFF` })] }), _jsxs("div", { className: "sellerselleroffers__layout-005", children: [_jsx("span", { children: "Applicable to:" }), _jsx("span", { className: "sellerselleroffers__text-004", children: offer.applicable_to })] }), offer.min_order && offer.min_order > 0 ? (_jsxs("div", { className: "sellerselleroffers__layout-005", children: [_jsx("span", { children: "Min Order:" }), _jsxs("span", { children: ["\u20B9", offer.min_order] })] })) : null, _jsxs("div", { className: "sellerselleroffers__layout-006", children: [_jsx("span", { children: "Valid:" }), _jsxs("span", { children: [offer.start_date, " to ", offer.end_date] })] })] })] }), _jsxs("div", { className: "sellerselleroffers__layout-007", children: [_jsx("button", { type: "button", onClick: () => handleToggleStatus(offer.id), className: `sellerselleroffers__action-button-005 ${isActive
                                            ? "sellerselleroffers__action-button-006"
                                            : "sellerselleroffers__action-button-007"}`, children: isActive ? "Pause" : "Activate" }), _jsx("button", { type: "button", onClick: () => handleDelete(offer.id), className: "sellerselleroffers__danger-button-001", title: "Delete Offer", children: "\uD83D\uDDD1\uFE0F" })] })] }, offer.id));
                }) }), isCreateModalOpen && (_jsx("div", { className: "sellerselleroffers__overlay-001 animate-fadeIn", children: _jsxs("div", { className: "sellerselleroffers__card-002", children: [_jsxs("div", { className: "sellerselleroffers__layout-008", children: [_jsxs("div", { className: "sellerselleroffers__layout-009", children: [_jsx("span", { className: "sellerselleroffers__text-005", children: "\uD83C\uDF89" }), _jsx("h3", { className: "sellerselleroffers__heading-003", children: "Create Store Offer" })] }), _jsx("button", { type: "button", onClick: () => setIsCreateModalOpen(false), className: "sellerselleroffers__action-button-008", children: "\u2715" })] }), _jsxs("form", { onSubmit: handleCreateOffer, className: "sellerselleroffers__form-001", children: [_jsxs("div", { children: [_jsx("label", { className: "sellerselleroffers__field-label-001", children: "Offer Title *" }), _jsx("input", { type: "text", value: name, onChange: (e) => setName(e.target.value), placeholder: "e.g. Weekend Rice Festival 10% Off", required: true, className: "sellerselleroffers__form-field-001" })] }), _jsxs("div", { className: "sellerselleroffers__grid-002", children: [_jsxs("div", { children: [_jsx("label", { className: "sellerselleroffers__field-label-001", children: "Coupon Code (Optional)" }), _jsx("input", { type: "text", value: code, onChange: (e) => setCode(e.target.value), placeholder: "e.g. RICE10", className: "sellerselleroffers__form-field-002" })] }), _jsxs("div", { children: [_jsx("label", { className: "sellerselleroffers__field-label-001", children: "Offer Type" }), _jsxs("select", { value: type, onChange: (e) => setType(e.target.value), className: "sellerselleroffers__form-field-003", children: [_jsx("option", { value: "percentage", children: "Percentage (%)" }), _jsx("option", { value: "flat", children: "Flat Amount (\u20B9)" }), _jsx("option", { value: "category", children: "Category Discount" }), _jsx("option", { value: "combo", children: "Combo Offer" })] })] })] }), _jsxs("div", { className: "sellerselleroffers__grid-002", children: [_jsxs("div", { children: [_jsx("label", { className: "sellerselleroffers__field-label-001", children: "Discount Value *" }), _jsx("input", { type: "number", value: discountValue, onChange: (e) => setDiscountValue(e.target.value), placeholder: "10", min: "1", required: true, className: "sellerselleroffers__form-field-004" })] }), _jsxs("div", { children: [_jsx("label", { className: "sellerselleroffers__field-label-001", children: "Min Order (\u20B9)" }), _jsx("input", { type: "number", value: minOrder, onChange: (e) => setMinOrder(e.target.value), placeholder: "199", min: "0", className: "sellerselleroffers__form-field-001" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "sellerselleroffers__field-label-001", children: "Applicable Products / Category" }), _jsxs("select", { value: applicableTo, onChange: (e) => setApplicableTo(e.target.value), className: "sellerselleroffers__form-field-003", children: [_jsx("option", { value: "All Products", children: "All Store Products" }), _jsx("option", { value: "Grocery & Staples", children: "Grocery & Staples" }), _jsx("option", { value: "Atta & Flours", children: "Atta & Flours" }), _jsx("option", { value: "Cooking Oil & Ghee", children: "Cooking Oil & Ghee" }), _jsx("option", { value: "Dairy & Bread", children: "Dairy & Bread" }), _jsx("option", { value: "Snacks & Packaged Food", children: "Snacks & Packaged Food" })] })] }), _jsxs("div", { className: "sellerselleroffers__grid-002", children: [_jsxs("div", { children: [_jsx("label", { className: "sellerselleroffers__field-label-001", children: "Start Date" }), _jsx("input", { type: "date", value: startDate, onChange: (e) => setStartDate(e.target.value), className: "sellerselleroffers__form-field-005" })] }), _jsxs("div", { children: [_jsx("label", { className: "sellerselleroffers__field-label-001", children: "End Date" }), _jsx("input", { type: "date", value: endDate, onChange: (e) => setEndDate(e.target.value), className: "sellerselleroffers__form-field-005" })] })] }), _jsxs("div", { className: "sellerselleroffers__layout-010", children: [_jsx("button", { type: "button", onClick: () => setIsCreateModalOpen(false), className: "sellerselleroffers__action-button-009", children: "Cancel" }), _jsx("button", { type: "submit", className: "sellerselleroffers__action-button-010", children: "Launch Offer" })] })] })] }) }))] }));
};
