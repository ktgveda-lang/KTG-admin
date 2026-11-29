import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Edit3, Plus } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api } from "@/services/service";

function ContentPage({ toaster }) {
  const router = useRouter();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", slug: "", content: "", status: "published" });
  const [saving, setSaving] = useState(false);

  const loadPages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Api("get", "cms", null, router);
      setPages(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load CMS pages" });
    } finally {
      setLoading(false);
    }
  }, [router, toaster]);

  useEffect(() => {
    loadPages();
  }, [loadPages]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await Api("put", `cms/${editing._id}`, form, router);
        toaster?.({ type: "success", message: "Page updated" });
      } else {
        await Api("post", "cms", form, router);
        toaster?.({ type: "success", message: "Page created" });
      }
      setFormOpen(false);
      loadPages();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not save page" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Content" }]} />
          <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">CMS &amp; Content</h1>
          <p className="text-sm text-[#4A5D52]">Manage policies, story pages, and storefront content.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setForm({ title: "", slug: "", content: "", status: "published" });
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Page
        </button>
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={pages}
          emptyTitle="No CMS pages yet"
          columns={[
            { key: "title", label: "Title", render: (r) => <span className="font-semibold text-[#174D32]">{r.title}</span> },
            { key: "slug", label: "Slug" },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "published"} /> },
            {
              key: "actions",
              label: "Edit",
              render: (r) => (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(r);
                    setForm({
                      title: r.title || "",
                      slug: r.slug || "",
                      content: r.content || "",
                      status: r.status || "published",
                    });
                    setFormOpen(true);
                  }}
                  className="rounded-lg p-1.5 text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              ),
            },
          ]}
        />
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xl space-y-4"
          >
            <h2 className="text-lg font-semibold text-[#174D32]">{editing ? "Edit Page" : "New CMS Page"}</h2>
            <input
              type="text"
              required
              placeholder="Page Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="slug (e.g. privacy-policy)"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
            />
            <textarea
              rows={6}
              placeholder="Page HTML or Markdown content..."
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full rounded-xl border border-[#DCE5D8] p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border border-[#DCE5D8] px-4 py-2 text-sm cursor-pointer">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
                {saving ? "Saving..." : "Save Page"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default isAuth(ContentPage);
