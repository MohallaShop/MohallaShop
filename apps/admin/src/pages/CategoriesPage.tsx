import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
import { AdminCategory } from "../types/admin";

export interface CategoriesPageProps {
  initialAction?: string;
  initialTab?: string;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({ initialAction }) => {
  const { toast } = useToast();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(initialAction === "create");
  const [editingCat, setEditingCat] = useState<AdminCategory | null>(null);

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
    } catch (err: any) {
      toast.error(err.message || "Failed to load categories");
    } finally {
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

  const handleOpenEdit = (c: AdminCategory) => {
    setEditingCat(c);
    setName(c.name);
    setSlug(c.slug);
    setIcon(c.icon || "ShoppingBag");
    setSortOrder(c.sort_order || 0);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      if (editingCat) {
        await adminApi.updateCategory(editingCat.id, {
          name: name.trim(),
          slug: slug.trim() || undefined,
          icon,
          sort_order: sortOrder,
        });
        toast.success("Category updated successfully");
      } else {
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
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete or disable this category?")) return;
    try {
      const res = await adminApi.deleteCategory(id);
      toast.success(res.message || "Category updated");
      fetchCategories();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete category");
    }
  };

  return (
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-justify-content-between-8ef22 admin-gap-2-5-7e9a2">
        <div>
          <h2 className="admin-heading">Global Category Taxonomy</h2>
          <p className="admin-desc admin-margin-top-0-5-15e1b">
            Admin standardized catalog taxonomy governing all products and merchant categories.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="admin-btn-action admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-md-421ac admin-font-size-11px-d058c admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-self-start-5aae0 admin-sm-self-auto-ad5c9 admin-box-shadow-xs-cef5b"
        >
          + Create Master Category
        </button>
      </div>

      <div className="admin-card admin-overflow-hidden-2cd02">
        {loading ? (
          <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading categories...</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-display-block-0214b admin-md-hidden-e477a admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
              {categories.map((c) => (
                <div key={c.id} className="admin-padding-2-5-9fe52 admin-vertical-space-1-5-5a250 admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                  <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
                    <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-min-width-0-7e0b7">
                      <span className="admin-width-6-7ec10 admin-height-6-f6fe9 admin-border-radius-07389 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-bold-69450 admin-font-size-11px-d058c admin-shrink-0-012fb">
                        📁
                      </span>
                      <div className="admin-min-width-0-7e0b7">
                        <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-12px-69cdf admin-truncate-f283e">{c.name}</div>
                        <div className="admin-font-size-9-5px-0a1f8 admin-font-mono-0e657 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e">/{c.slug}</div>
                      </div>
                    </div>
                    <StatusBadge status={c.status || "active"} size="sm" />
                  </div>

                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-10px-1dc57 admin-padding-top-1-6b7d6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                    <div className="admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027">
                      Products: <strong className="admin-text-color-slate-900-f5f13 admin-dark-text-slate-200-7b1a9">{c.product_count ?? 0}</strong>
                      <span className="admin-margin-inline-1-0da48 admin-text-color-slate-300-02d45 admin-dark-text-slate-600-d8ef3">·</span>
                      Merchants: <strong className="admin-text-color-slate-900-f5f13 admin-dark-text-slate-200-7b1a9">{c.seller_count ?? 0}</strong>
                    </div>
                    <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">
                      <button
                        onClick={() => handleOpenEdit(c)}
                        className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-800-5268e admin-border-radius-07389 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-cursor-pointer-34516"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de admin-hover-bg-rose-50-85cfc admin-dark-hover-bg-rose-950-40-f5e6f admin-border-radius-07389 admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-900-60-b5ef6 admin-cursor-pointer-34516"
                      >
                        Delete
                      </button>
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
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Order</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Category Name</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Slug</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Products</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Merchants</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Status</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">Actions</th>
                  </tr>
                </thead>
                <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                  {categories.map((c) => (
                    <tr key={c.id} className="admin-hover-bg-slate-50-70-94624 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-mono-0e657 admin-text-color-slate-400-8d44c admin-font-bold-69450">{c.sort_order}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                          <span className="admin-width-6-7ec10 admin-height-6-f6fe9 admin-border-radius-07389 admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-40-c6772 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-bold-69450 admin-font-size-11px-d058c">
                            📁
                          </span>
                          <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{c.name}</span>
                        </div>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-mono-0e657 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">/{c.slug}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-medium-2689f admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">{c.product_count ?? 0}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-medium-2689f admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">{c.seller_count ?? 0}</td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <StatusBadge status={c.status || "active"} size="sm" />
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">
                        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-1-5-58284">
                          <button
                            onClick={() => handleOpenEdit(c)}
                            className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-800-5268e admin-border-radius-07389 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-cursor-pointer-34516"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(c.id)}
                            className="admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-rose-700-b5442 admin-dark-text-rose-400-897de admin-hover-bg-rose-50-85cfc admin-dark-hover-bg-rose-950-40-f5e6f admin-border-radius-07389 admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-900-60-b5ef6 admin-cursor-pointer-34516"
                          >
                            Delete
                          </button>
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

      {/* Create / Edit Modal (Portal centered in middle of screen) */}
      {showModal &&
        createPortal(
          <div
            className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-3-eb6e8 admin-sm-p-4-18845 admin-background-slate-900-60-17b6d admin-backdrop-blur-xs-1839a animate-in fade-in admin-duration-150-233c0"
            role="dialog"
            aria-modal="true"
          >
            <div
              className="admin-width-full-6da6a admin-max-width-md-9794a admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xl-14e46 admin-overflow-hidden-2cd02 animate-in zoom-in-95 admin-duration-150-233c0 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-padding-4-8e634 admin-sm-p-5-f704b admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                <h3 className="admin-font-extrabold-0ce2a admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-sm-fc747 admin-sm-text-base-9bcf4">
                  {editingCat ? "Edit Category" : "Create Master Category"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="admin-width-8-2bbcf admin-height-8-ed8a5 admin-border-radius-lg-5f22e admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-text-color-slate-400-8d44c admin-hover-text-slate-600-51506 admin-dark-hover-text-white-48a4d admin-font-size-sm-fc747 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSave} className="admin-padding-4-8e634 admin-sm-p-5-f704b admin-vertical-space-3-5-9c6cd admin-font-size-xs-35909">
                <div>
                  <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-margin-bottom-1-65281">Category Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!editingCat) {
                        setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
                      }
                    }}
                    required
                    placeholder="e.g. Dairy, Bread & Eggs"
                    className="admin-width-full-6da6a admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-background-slate-50-f97e9 admin-dark-bg-slate-800-80-446b6 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-medium-2689f admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a"
                  />
                </div>
                <div>
                  <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-margin-bottom-1-65281">URL Slug</label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="e.g. dairy-bread-eggs"
                    className="admin-width-full-6da6a admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-background-slate-50-f97e9 admin-dark-bg-slate-800-80-446b6 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-font-mono-0e657 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a"
                  />
                </div>
                <div>
                  <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-margin-bottom-1-65281">Sort Order Position</label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="admin-width-full-6da6a admin-height-9-e7a76 admin-padding-inline-3-0e17f admin-background-slate-50-f97e9 admin-dark-bg-slate-800-80-446b6 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a"
                  />
                </div>
                <div className="admin-padding-top-3-ce335 admin-display-flex-60fbb admin-justify-content-end-77c08 admin-gap-2-77a2a admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-border-radius-lg-5f22e admin-font-semibold-e83a7 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="admin-padding-inline-4-5-79566 admin-padding-block-2-03b4d admin-background-6c2bd9-ccb16 admin-hover-bg-5b21b6-2e747 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-font-bold-69450 admin-box-shadow-xs-cef5b admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                  >
                    {editingCat ? "Save Changes" : "Create Category"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
