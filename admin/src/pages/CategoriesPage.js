import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
export const CategoriesPage = ({ initialAction }) => {
    const { toast } = useToast();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(initialAction === "create");
    const [editingCat, setEditingCat] = useState(null);
    // Form fields
    const [name, setName] = useState("");
    const [slug, setSlug] = useState("");
    const [icon, setIcon] = useState("ShoppingBag");
    const [sortOrder, setSortOrder] = useState(0);
    const fetchCategories = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getCategories();
            if (res && res.categories) {
                setCategories(res.categories);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load categories");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchCategories();
    }, []);
    const handleOpenCreate = () => {
        setEditingCat(null);
        setName("");
        setSlug("");
        setIcon("ShoppingBag");
        setSortOrder(categories.length + 1);
        setShowModal(true);
    };
    const handleOpenEdit = (c) => {
        setEditingCat(c);
        setName(c.name);
        setSlug(c.slug);
        setIcon(c.icon || "ShoppingBag");
        setSortOrder(c.sort_order || 0);
        setShowModal(true);
    };
    const handleSave = async (e) => {
        e.preventDefault();
        if (!name.trim())
            return;
        try {
            if (editingCat) {
                await adminApi.updateCategory(editingCat.id, {
                    name: name.trim(),
                    slug: slug.trim() || undefined,
                    icon,
                    sort_order: sortOrder,
                });
                toast.success("Category updated successfully");
            }
            else {
                await adminApi.createCategory({
                    name: name.trim(),
                    slug: slug.trim() || undefined,
                    icon,
                    sort_order: sortOrder,
                });
                toast.success("Global category created");
            }
            setShowModal(false);
            fetchCategories();
        }
        catch (err) {
            toast.error(err.message || "Operation failed");
        }
    };
    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete or disable this category?"))
            return;
        try {
            const res = await adminApi.deleteCategory(id);
            toast.success(res.message || "Category updated");
            fetchCategories();
        }
        catch (err) {
            toast.error(err.message || "Failed to delete category");
        }
    };
    return (_jsxs("div", { className: "admin-categories-page__section-ed9a9ae", children: [_jsxs("div", { className: "admin-categories-page__layout-6709008", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Global Category Taxonomy" }), _jsx("p", { className: "admin-categories-page__body-text-af2cb54 admin-desc", children: "Admin standardized catalog taxonomy governing all products and merchant categories." })] }), _jsx("button", { onClick: handleOpenCreate, className: "admin-categories-page__action-1d578e7 admin-btn-action", children: "+ Create Master Category" })] }), _jsx("div", { className: "admin-categories-page__section-ce50dbb admin-card", children: loading ? (_jsx("div", { className: "admin-categories-page__section-f536a0b", children: "Loading categories..." })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "admin-categories-page__section-59bb802", children: categories.map((c) => (_jsxs("div", { className: "admin-categories-page__section-9e067f6", children: [_jsxs("div", { className: "admin-categories-page__layout-297a8a8", children: [_jsxs("div", { className: "admin-categories-page__layout-444c2f4", children: [_jsx("span", { className: "admin-categories-page__text-77719ec", children: "\uD83D\uDCC1" }), _jsxs("div", { className: "admin-categories-page__section-d63a283", children: [_jsx("div", { className: "admin-categories-page__section-e1f0860", children: c.name }), _jsxs("div", { className: "admin-categories-page__section-593a8c6", children: ["/", c.slug] })] })] }), _jsx(StatusBadge, { status: c.status || "active", size: "sm" })] }), _jsxs("div", { className: "admin-categories-page__layout-f52d59d", children: [_jsxs("div", { className: "admin-categories-page__section-e8a5863", children: ["Products: ", _jsx("strong", { className: "admin-categories-page__strong-ba09ecc", children: c.product_count ?? 0 }), _jsx("span", { className: "admin-categories-page__text-5d195db", children: "\u00B7" }), "Merchants: ", _jsx("strong", { className: "admin-categories-page__strong-ba09ecc", children: c.seller_count ?? 0 })] }), _jsxs("div", { className: "admin-categories-page__layout-66426bc", children: [_jsx("button", { onClick: () => handleOpenEdit(c), className: "admin-categories-page__action-04f57d5", children: "Edit" }), _jsx("button", { onClick: () => handleDelete(c.id), className: "admin-categories-page__action-9569e9b", children: "Delete" })] })] })] }, c.id))) }), _jsx("div", { className: "admin-categories-page__section-6042561", children: _jsxs("table", { className: "admin-categories-page__table-60dfb97", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-categories-page__row-6d8ec1d", children: [_jsx("th", { className: "admin-categories-page__column-heading-fc7942e", children: "Order" }), _jsx("th", { className: "admin-categories-page__column-heading-fc7942e", children: "Category Name" }), _jsx("th", { className: "admin-categories-page__column-heading-fc7942e", children: "Slug" }), _jsx("th", { className: "admin-categories-page__column-heading-fc7942e", children: "Products" }), _jsx("th", { className: "admin-categories-page__column-heading-fc7942e", children: "Merchants" }), _jsx("th", { className: "admin-categories-page__column-heading-fc7942e", children: "Status" }), _jsx("th", { className: "admin-categories-page__column-heading-d182de0", children: "Actions" })] }) }), _jsx("tbody", { className: "admin-categories-page__tbody-8ec4efe", children: categories.map((c) => (_jsxs("tr", { className: "admin-categories-page__row-da2bb82", children: [_jsx("td", { className: "admin-categories-page__cell-a7b5e4a", children: c.sort_order }), _jsx("td", { className: "admin-categories-page__cell-76b95c2", children: _jsxs("div", { className: "admin-categories-page__layout-86df226", children: [_jsx("span", { className: "admin-categories-page__text-c0e99e4", children: "\uD83D\uDCC1" }), _jsx("span", { className: "admin-categories-page__text-bacd240", children: c.name })] }) }), _jsxs("td", { className: "admin-categories-page__cell-837586b", children: ["/", c.slug] }), _jsx("td", { className: "admin-categories-page__cell-0895ee2", children: c.product_count ?? 0 }), _jsx("td", { className: "admin-categories-page__cell-0895ee2", children: c.seller_count ?? 0 }), _jsx("td", { className: "admin-categories-page__cell-76b95c2", children: _jsx(StatusBadge, { status: c.status || "active", size: "sm" }) }), _jsx("td", { className: "admin-categories-page__cell-0892dce", children: _jsxs("div", { className: "admin-categories-page__layout-0b1d390", children: [_jsx("button", { onClick: () => handleOpenEdit(c), className: "admin-categories-page__action-989c0d8", children: "Edit" }), _jsx("button", { onClick: () => handleDelete(c.id), className: "admin-categories-page__action-a79771c", children: "Delete" })] }) })] }, c.id))) })] }) })] })) }), showModal &&
                createPortal(_jsx("div", { className: "admin-categories-page__layout-0506a74", role: "dialog", "aria-modal": "true", children: _jsxs("div", { className: "admin-categories-page__panel-871208b", onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "admin-categories-page__layout-5b5b895", children: [_jsx("h3", { className: "admin-categories-page__heading-5522f9c", children: editingCat ? "Edit Category" : "Create Master Category" }), _jsx("button", { type: "button", onClick: () => setShowModal(false), className: "admin-categories-page__action-df5bfba", "aria-label": "Close modal", children: "\u2715" })] }), _jsxs("form", { onSubmit: handleSave, className: "admin-categories-page__form-b38dc74", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-categories-page__field-label-eedea60", children: "Category Name *" }), _jsx("input", { type: "text", value: name, onChange: (e) => {
                                                    setName(e.target.value);
                                                    if (!editingCat) {
                                                        setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
                                                    }
                                                }, required: true, placeholder: "e.g. Dairy, Bread & Eggs", className: "admin-categories-page__field-dd047bd" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-categories-page__field-label-eedea60", children: "URL Slug" }), _jsx("input", { type: "text", value: slug, onChange: (e) => setSlug(e.target.value), placeholder: "e.g. dairy-bread-eggs", className: "admin-categories-page__field-f42170f" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-categories-page__field-label-eedea60", children: "Sort Order Position" }), _jsx("input", { type: "number", value: sortOrder, onChange: (e) => setSortOrder(Number(e.target.value)), className: "admin-categories-page__field-149c16d" })] }), _jsxs("div", { className: "admin-categories-page__layout-c03b56a", children: [_jsx("button", { type: "button", onClick: () => setShowModal(false), className: "admin-categories-page__action-7cfd8ab", children: "Cancel" }), _jsx("button", { type: "submit", className: "admin-categories-page__action-e52d2c1", children: editingCat ? "Save Changes" : "Create Category" })] })] })] }) }), document.body)] }));
};
