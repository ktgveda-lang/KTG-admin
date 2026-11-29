import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Edit3, Plus, RefreshCw, Trash2 } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import FilterDropdown from "@/components/ui/FilterDropdown";
import Pagination from "@/components/ui/Pagination";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import SearchBar from "@/components/ui/SearchBar";
import SideDrawer from "@/components/ui/SideDrawer";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api, ApiFormData } from "@/services/service";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  compareAtPrice: "",
  stock: "0",
  status: "active",
  isFeatured: false,
};

function ProductsPage({ toaster }) {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      const res = await Api("get", `products?${params.toString()}`, null, router);
      setProducts(Array.isArray(res?.data) ? res.data : res?.data?.products || []);
      setPagination(res?.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load products" });
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, router, toaster]);

  useEffect(() => {
    const t = setTimeout(loadProducts, 250);
    return () => clearTimeout(t);
  }, [loadProducts]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setFormOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || "",
      description: p.description || "",
      price: String(p.price ?? ""),
      compareAtPrice: String(p.compareAtPrice ?? ""),
      stock: String(p.stock ?? 0),
      status: p.status || "active",
      isFeatured: Boolean(p.isFeatured),
    });
    setImageFile(null);
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = "Product name is required (min 2 characters)";
    }
    const priceNum = Number(form.price);
    if (!form.price || Number.isNaN(priceNum) || priceNum <= 0) {
      nextErrors.price = "Enter a valid INR price greater than 0";
    }
    if (form.compareAtPrice !== "" && (Number.isNaN(Number(form.compareAtPrice)) || Number(form.compareAtPrice) < 0)) {
      nextErrors.compareAtPrice = "Compare price cannot be negative";
    }
    if (form.stock !== "" && (Number.isNaN(Number(form.stock)) || Number(form.stock) < 0)) {
      nextErrors.stock = "Stock cannot be negative";
    }
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("description", form.description.trim());
      fd.append("price", String(Number(form.price) || 0));
      if (form.compareAtPrice) fd.append("compareAtPrice", String(Number(form.compareAtPrice)));
      fd.append("stock", String(Number(form.stock) || 0));
      fd.append("status", form.status);
      fd.append("isFeatured", String(form.isFeatured));
      if (imageFile) fd.append("images", imageFile);

      if (editing) {
        await ApiFormData("put", `products/${editing._id}`, fd, router);
        toaster?.({ type: "success", message: "Product updated" });
      } else {
        await ApiFormData("post", "products", fd, router);
        toaster?.({ type: "success", message: "Product created" });
      }
      setFormOpen(false);
      loadProducts();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not save product" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await Api("delete", `products/${deleteTarget._id}`, null, router);
      toaster?.({ type: "success", message: "Product deleted" });
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not delete product" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Products" }]} />
          <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Products</h1>
          <p className="text-sm text-[#4A5D52]">Manage Ayurvedic formulations and stock levels.</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadProducts}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5D8] bg-white px-3.5 py-2 text-sm font-medium cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#113B26] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs flex flex-col sm:flex-row gap-3">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search products..."
          className="flex-1"
        />
        <FilterDropdown
          label="Status"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Statuses" },
            { value: "active", label: "Active" },
            { value: "draft", label: "Draft" },
            { value: "archived", label: "Archived" },
          ]}
        />
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={products}
          emptyTitle="No products found"
          emptyDescription="Add your first Ayurvedic formulation to get started."
          columns={[
            { key: "name", label: "Product", render: (r) => <span className="font-semibold text-[#174D32]">{r.name}</span> },
            { key: "price", label: "Price", render: (r) => `₹${Number(r.price || 0).toLocaleString("en-IN")}` },
            { key: "stock", label: "Stock", render: (r) => r.stock ?? 0 },
            { key: "isFeatured", label: "Featured", render: (r) => (r.isFeatured ? "Yes" : "No") },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "active"} /> },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(r)}
                    className="rounded-lg p-1.5 text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(r)}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ),
            },
          ]}
        />
        <Pagination
          page={page}
          totalPages={pagination.totalPages || 1}
          total={pagination.total || products.length}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
        />
      </div>

      <SideDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Product" : "Add New Product"}
        subtitle="Catalog Management"
        size="lg"
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Jamun Beej Churna"
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[#397A50] ${
                  formErrors.name ? "border-red-400" : "border-[#DCE5D8]"
                }`}
              />
              {formErrors.name && <p className="mt-1 text-xs text-red-600">{formErrors.name}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Ayurvedic seed churna formulation, key benefits, and dosage..."
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm outline-none focus:border-[#397A50]"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Price (₹) *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="e.g. 399"
                  className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm ${
                    formErrors.price ? "border-red-400" : "border-[#DCE5D8]"
                  }`}
                />
                {formErrors.price && <p className="mt-1 text-xs text-red-600">{formErrors.price}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Compare Price (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={form.compareAtPrice}
                  onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                  placeholder="e.g. 499"
                  className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm ${
                    formErrors.compareAtPrice ? "border-red-400" : "border-[#DCE5D8]"
                  }`}
                />
                {formErrors.compareAtPrice && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.compareAtPrice}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Stock</label>
                <input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="e.g. 100"
                  className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm ${
                    formErrors.stock ? "border-red-400" : "border-[#DCE5D8]"
                  }`}
                />
                {formErrors.stock && <p className="mt-1 text-xs text-red-600">{formErrors.stock}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                >
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="accent-[#174D32]"
                />
                Featured Product
              </label>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Product Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="mt-1 w-full text-xs text-[#4A5D52]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border border-[#DCE5D8] px-4 py-2 text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                {saving ? "Saving..." : "Save Product"}
              </button>
            </div>
          </form>
      </SideDrawer>

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name || "product"}?`}
        description="This action permanently removes the product from the catalog."
        confirmLabel="Delete"
        confirmTone="danger"
        loading={saving}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default isAuth(ProductsPage);
