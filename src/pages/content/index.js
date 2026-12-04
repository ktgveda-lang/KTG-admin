import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Edit3, Plus, RefreshCw, Trash2, X } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import SideDrawer from "@/components/ui/SideDrawer";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api } from "@/services/service";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

function ContentPage({ toaster }) {
  const router = useRouter();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", slug: "", content: "", status: "active" });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const editorConfig = useMemo(
    () => ({
      readonly: false,
      height: 380,
      placeholder: "Write page content...",
      toolbarAdaptive: false,
    }),
    [],
  );

  const loadPages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Api("get", "cms", null, router);
      const list = res?.data?.data || res?.data || [];
      setPages(Array.isArray(list) ? list : []);
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load CMS pages" });
    } finally {
      setLoading(false);
    }
  }, [router, toaster]);

  useEffect(() => {
    loadPages();
  }, [loadPages]);

  const openEdit = async (row) => {
    try {
      const res = await Api("get", `cms/${row._id}`, null, router);
      const full = res?.data?.data || res?.data || row;
      setEditing(full);
      setForm({
        title: full.title || "",
        slug: full.slug || "",
        content: full.content || "",
        status: full.status || "active",
      });
      setFormOpen(true);
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not load page content" });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await Api("put", `cms/${editing._id}`, form, router);
        toaster?.({ type: "success", message: "Page updated successfully" });
      } else {
        await Api("post", "cms", form, router);
        toaster?.({ type: "success", message: "Page created successfully" });
      }
      setFormOpen(false);
      loadPages();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not save page" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await Api("delete", `cms/${deleteTarget._id}`, null, router);
      toaster?.({ type: "success", message: "Page deleted successfully" });
      setDeleteTarget(null);
      loadPages();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not delete page" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Content" }]} />
          <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">CMS &amp; Policy Content</h1>
          <p className="text-sm text-[#4A5D52]">
            Edit Privacy Policy, Terms of Service, Shipping Policy, Refund Policy, and website pages using Jodit Editor.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadPages}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5D8] bg-white px-3.5 py-2 text-sm font-medium cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setForm({ title: "", slug: "", content: "", status: "active" });
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Page
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={pages}
          emptyTitle="No CMS pages yet"
          columns={[
            {
              key: "title",
              label: "Title",
              render: (r) => <span className="font-semibold text-[#174D32]">{r.title}</span>,
            },
            {
              key: "slug",
              label: "Slug",
              render: (r) => <span className="font-mono text-xs text-[#4A5D52]">/{r.slug}</span>,
            },
            {
              key: "updatedAt",
              label: "Last Updated",
              render: (r) => (
                <span className="text-xs text-[#4A5D52]">
                  {r.updatedAt ? new Date(r.updatedAt).toLocaleString() : "—"}
                </span>
              ),
            },
            {
              key: "status",
              label: "Status",
              render: (r) => <StatusBadge status={r.status || "active"} />,
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(r)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(r.isSystem)}
                    title={r.isSystem ? "System page cannot be deleted" : "Delete page"}
                    onClick={() => setDeleteTarget(r)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              ),
            },
          ]}
        />
      </div>

      <SideDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit: ${editing.title}` : "New CMS Page"}
        subtitle="Content Management"
        size="xl"
      >
        <form onSubmit={handleSave} className="space-y-4">

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Slug *</label>
                <input
                  type="text"
                  required
                  disabled={Boolean(editing?.isSystem)}
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm disabled:bg-[#F7F9F7]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1.5">
                Page Content
              </label>
              <JoditEditor
                value={form.content}
                config={editorConfig}
                onBlur={(newContent) => setForm((prev) => ({ ...prev, content: newContent }))}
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
                className="rounded-xl bg-[#174D32] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
      </SideDrawer>
      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.title || "page"}?`}
        description="This action permanently removes this CMS page."
        confirmLabel="Delete"
        confirmTone="danger"
        loading={saving}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default isAuth(ContentPage);
