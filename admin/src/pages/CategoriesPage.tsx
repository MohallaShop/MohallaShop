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
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="admin-heading">Global Category Taxonomy</h2>
          <p className="admin-desc mt-0.5">
            Admin standardized catalog taxonomy governing all products and merchant categories.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="admin-btn-action bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
        >
          + Create Master Category
        </button>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading categories...</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {categories.map((c) => (
                <div key={c.id} className="p-2.5 space-y-1.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-[11px] shrink-0">
                        📁
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white text-[12px] truncate">{c.name}</div>
                        <div className="text-[9.5px] font-mono text-slate-500 dark:text-slate-400 truncate">/{c.slug}</div>
                      </div>
                    </div>
                    <StatusBadge status={c.status || "active"} size="sm" />
                  </div>

                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-slate-600 dark:text-slate-400">
                      Products: <strong className="text-slate-900 dark:text-slate-200">{c.product_count ?? 0}</strong>
                      <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
                      Merchants: <strong className="text-slate-900 dark:text-slate-200">{c.seller_count ?? 0}</strong>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(c)}
                        className="px-2 py-0.5 text-[9.5px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="px-2 py-0.5 text-[9.5px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded border border-rose-200 dark:border-rose-900/60 cursor-pointer"
                      >
                        Delete
                      </button>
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
                    <th className="px-3.5 py-2.5">Order</th>
                    <th className="px-3.5 py-2.5">Category Name</th>
                    <th className="px-3.5 py-2.5">Slug</th>
                    <th className="px-3.5 py-2.5">Products</th>
                    <th className="px-3.5 py-2.5">Merchants</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                  {categories.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-3.5 py-2.5 font-mono text-slate-400 font-bold">{c.sort_order}</td>
                      <td className="px-3.5 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-[11px]">
                            📁
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-slate-500 dark:text-slate-400">/{c.slug}</td>
                      <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">{c.product_count ?? 0}</td>
                      <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">{c.seller_count ?? 0}</td>
                      <td className="px-3.5 py-2.5">
                        <StatusBadge status={c.status || "active"} size="sm" />
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(c)}
                            className="px-2 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(c.id)}
                            className="px-2 py-1 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded border border-rose-200 dark:border-rose-900/60 cursor-pointer"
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
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
            role="dialog"
            aria-modal="true"
          >
            <div
              className="w-full max-w-md bg-white dark:bg-[#131B2E] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150 text-slate-900 dark:text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-[#131B2E]">
                <h3 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">
                  {editingCat ? "Edit Category" : "Create Master Category"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm transition-colors cursor-pointer"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSave} className="p-4 sm:p-5 space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Category Name *</label>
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
                    className="w-full h-9 px-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-1 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">URL Slug</label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="e.g. dairy-bread-eggs"
                    className="w-full h-9 px-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Sort Order Position</label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="w-full h-9 px-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-purple-600"
                  />
                </div>
                <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4.5 py-2 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white rounded-lg font-bold shadow-xs transition-colors cursor-pointer"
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
