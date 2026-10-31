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
    <div className="admin-categories-page__section-ed9a9ae">
      <div className="admin-categories-page__layout-6709008">
        <div>
          <h2 className="admin-heading">Global Category Taxonomy</h2>
          <p className="admin-categories-page__body-text-af2cb54 admin-desc">
            Admin standardized catalog taxonomy governing all products and merchant categories.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="admin-categories-page__action-1d578e7 admin-btn-action"
        >
          + Create Master Category
        </button>
      </div>

      <div className="admin-categories-page__section-ce50dbb admin-card">
        {loading ? (
          <div className="admin-categories-page__section-f536a0b">Loading categories...</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-categories-page__section-59bb802">
              {categories.map((c) => (
                <div key={c.id} className="admin-categories-page__section-9e067f6">
                  <div className="admin-categories-page__layout-297a8a8">
                    <div className="admin-categories-page__layout-444c2f4">
                      <span className="admin-categories-page__text-77719ec">
                        📁
                      </span>
                      <div className="admin-categories-page__section-d63a283">
                        <div className="admin-categories-page__section-e1f0860">{c.name}</div>
                        <div className="admin-categories-page__section-593a8c6">/{c.slug}</div>
                      </div>
                    </div>
                    <StatusBadge status={c.status || "active"} size="sm" />
                  </div>

                  <div className="admin-categories-page__layout-f52d59d">
                    <div className="admin-categories-page__section-e8a5863">
                      Products: <strong className="admin-categories-page__strong-ba09ecc">{c.product_count ?? 0}</strong>
                      <span className="admin-categories-page__text-5d195db">·</span>
                      Merchants: <strong className="admin-categories-page__strong-ba09ecc">{c.seller_count ?? 0}</strong>
                    </div>
                    <div className="admin-categories-page__layout-66426bc">
                      <button
                        onClick={() => handleOpenEdit(c)}
                        className="admin-categories-page__action-04f57d5"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="admin-categories-page__action-9569e9b"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="admin-categories-page__section-6042561">
              <table className="admin-categories-page__table-60dfb97">
                <thead>
                  <tr className="admin-categories-page__row-6d8ec1d">
                    <th className="admin-categories-page__column-heading-fc7942e">Order</th>
                    <th className="admin-categories-page__column-heading-fc7942e">Category Name</th>
                    <th className="admin-categories-page__column-heading-fc7942e">Slug</th>
                    <th className="admin-categories-page__column-heading-fc7942e">Products</th>
                    <th className="admin-categories-page__column-heading-fc7942e">Merchants</th>
                    <th className="admin-categories-page__column-heading-fc7942e">Status</th>
                    <th className="admin-categories-page__column-heading-d182de0">Actions</th>
                  </tr>
                </thead>
                <tbody className="admin-categories-page__tbody-8ec4efe">
                  {categories.map((c) => (
                    <tr key={c.id} className="admin-categories-page__row-da2bb82">
                      <td className="admin-categories-page__cell-a7b5e4a">{c.sort_order}</td>
                      <td className="admin-categories-page__cell-76b95c2">
                        <div className="admin-categories-page__layout-86df226">
                          <span className="admin-categories-page__text-c0e99e4">
                            📁
                          </span>
                          <span className="admin-categories-page__text-bacd240">{c.name}</span>
                        </div>
                      </td>
                      <td className="admin-categories-page__cell-837586b">/{c.slug}</td>
                      <td className="admin-categories-page__cell-0895ee2">{c.product_count ?? 0}</td>
                      <td className="admin-categories-page__cell-0895ee2">{c.seller_count ?? 0}</td>
                      <td className="admin-categories-page__cell-76b95c2">
                        <StatusBadge status={c.status || "active"} size="sm" />
                      </td>
                      <td className="admin-categories-page__cell-0892dce">
                        <div className="admin-categories-page__layout-0b1d390">
                          <button
                            onClick={() => handleOpenEdit(c)}
                            className="admin-categories-page__action-989c0d8"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(c.id)}
                            className="admin-categories-page__action-a79771c"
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
            className="admin-categories-page__layout-0506a74"
            role="dialog"
            aria-modal="true"
          >
            <div
              className="admin-categories-page__panel-871208b"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-categories-page__layout-5b5b895">
                <h3 className="admin-categories-page__heading-5522f9c">
                  {editingCat ? "Edit Category" : "Create Master Category"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="admin-categories-page__action-df5bfba"
                  aria-label="Close modal"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSave} className="admin-categories-page__form-b38dc74">
                <div>
                  <label className="admin-categories-page__field-label-eedea60">Category Name *</label>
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
                    className="admin-categories-page__field-dd047bd"
                  />
                </div>
                <div>
                  <label className="admin-categories-page__field-label-eedea60">URL Slug</label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="e.g. dairy-bread-eggs"
                    className="admin-categories-page__field-f42170f"
                  />
                </div>
                <div>
                  <label className="admin-categories-page__field-label-eedea60">Sort Order Position</label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="admin-categories-page__field-149c16d"
                  />
                </div>
                <div className="admin-categories-page__layout-c03b56a">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="admin-categories-page__action-7cfd8ab"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="admin-categories-page__action-e52d2c1"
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
