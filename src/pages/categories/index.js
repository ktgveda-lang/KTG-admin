import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import SearchBar from "@/components/ui/SearchBar";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api, ApiFormData } from "@/services/service";

function CategoriesPage({ toaster }) {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", isActive: true, sortOrder: "0" });
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Api("get", "collections", null, router);
      setItems(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load categories" });
    } finally {
      setLoading(false);
    }
  }, [router, toaster]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const filtered = items.filter((c) =>
    !search.trim()
      ? true
      : String(c.name || "").toLowerCase().includes(search.trim().toLowerCase()),
  );

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("description", form.description.trim());
      fd.append("isActive", String(form.isActive));
      fd.append("sortOrder", String(Number(form.sortOrder) || 0));
      if (imageFile) fd.append("image", imageFile);

      if (editing) {
        await ApiFormData("put", `collections/${editing._id}`, fd, router);
        toaster?.({ type: "success", message: "Category updated" });
      } else {
        await ApiFormData("post", "collections", fd, router);
        toaster?.({ type: "success", message: "Category created" });
      }
      setFormOpen(false);
      loadCategories();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not save category" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await Api("delete", `collections/${deleteTarget._id}`, null, router);
      toaster?.({ type: "success", message: "Category deleted" });
      setDeleteTarget(null);
      loadCategories();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not delete category" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Categories" }]} />
          <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Categories</h1>
          <p className="text-sm text-[#4A5D52]">Organize Ayurvedic product collections.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setForm({ name: "", description: "", isActive: true, sortOrder: "0" });
            setImageFile(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#113B26] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs">
        <SearchBar value={search} onChange={setSearch} placeholder="Search categories..." />
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={filtered}
          emptyTitle="No categories found"
          columns={[
            { key: "name", label: "Name", render: (r) => <span className="font-semibold text-[#174D32]">{r.name}</span> },
            { key: "slug", label: "Slug" },
            { key: "sortOrder", label: "Order", render: (r) => r.sortOrder ?? 0 },
            {
              key: "isActive",
              label: "Status",
              render: (r) => <StatusBadge status={r.isActive === false ? "inactive" : "active"} />,
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(r);
                      setForm({
                        name: r.name || "",
                        description: r.description || "",
                        isActive: r.isActive !== false,
                        sortOrder: String(r.sortOrder ?? 0),
                      });
                      setImageFile(null);
                      setFormOpen(true);
                    }}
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
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xl space-y-4"
          >
            <h2 className="text-lg font-semibold text-[#174D32]">
              {editing ? "Edit Category" : "Add Category"}
            </h2>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Sort Order</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[#174D32]"
                />
                Active
              </label>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Category Image</label>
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
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name || "category"}?`}
        confirmLabel="Delete"
        confirmTone="danger"
        loading={saving}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default isAuth(CategoriesPage);
