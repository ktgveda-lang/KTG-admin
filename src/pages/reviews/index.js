import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Check, Edit3, Plus, Trash2, X } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import SideDrawer from "@/components/ui/SideDrawer";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api, ApiFormData } from "@/services/service";

const EMPTY_FORM = {
  reviewerName: "",
  reviewerRole: "",
  reviewerPhoto: "",
  product: "",
  rating: "5",
  comment: "",
  status: "approved",
};

function ReviewsPage({ toaster }) {
  const router = useRouter();
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const [revRes, prodRes] = await Promise.all([
        Api("get", "reviews?limit=50", null, router),
        Api("get", "products?limit=20", null, router).catch(() => null),
      ]);
      const list = Array.isArray(revRes?.data)
        ? revRes.data
        : Array.isArray(revRes?.data?.data)
          ? revRes.data.data
          : [];
      setReviews(list);

      const prodList = Array.isArray(prodRes?.data)
        ? prodRes.data
        : prodRes?.data?.products || [];
      setProducts(prodList);
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load reviews" });
    } finally {
      setLoading(false);
    }
  }, [router, toaster]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      reviewerName: r.reviewerName || r.user?.fullname || "",
      reviewerRole: r.reviewerRole || "",
      reviewerPhoto: r.reviewerPhoto || r.user?.image || "",
      product: r.product?._id || r.product || "",
      rating: String(r.rating || 5),
      comment: r.comment || "",
      status: r.status || "approved",
    });
    setFormOpen(true);
  };

  const handlePhotoUpload = async (file) => {
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await ApiFormData("post", "products/upload-media", fd, router);
      const url = res?.data?.url || res?.url || "";
      if (url) {
        setForm((prev) => ({ ...prev, reviewerPhoto: url }));
        toaster?.({ type: "success", message: "Photo uploaded to Cloudinary" });
      }
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Photo upload failed" });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.reviewerName.trim() || !form.comment.trim()) {
      toaster?.({ type: "error", message: "Name and review comment are required" });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        reviewerName: form.reviewerName.trim(),
        reviewerRole: form.reviewerRole.trim(),
        reviewerPhoto: form.reviewerPhoto.trim(),
        product: form.product || undefined,
        rating: Number(form.rating) || 5,
        comment: form.comment.trim(),
        status: form.status,
      };
      if (editing) {
        await Api("put", `reviews/admin/${editing._id}`, payload, router);
        toaster?.({ type: "success", message: "Testimonial updated" });
      } else {
        await Api("post", "reviews/admin", payload, router);
        toaster?.({ type: "success", message: "Testimonial added" });
      }
      setFormOpen(false);
      loadReviews();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not save testimonial" });
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await Api("put", `reviews/${id}/status`, { status }, router);
      toaster?.({ type: "success", message: `Review ${status}` });
      loadReviews();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to update review" });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await Api("delete", `reviews/${deleteTarget._id}`, null, router);
      toaster?.({ type: "success", message: "Review deleted" });
      setDeleteTarget(null);
      loadReviews();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to delete review" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Reviews" }]} />
          <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Reviews &amp; Testimonials</h1>
          <p className="text-sm text-[#4A5D52]">
            Manage customer reviews and homepage testimonials. Approved entries appear live on the website.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#113B26] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Testimonial
        </button>
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={reviews}
          emptyTitle="No reviews yet"
          columns={[
            {
              key: "user",
              label: "Reviewer",
              render: (r) => {
                const name = r.reviewerName || r.user?.fullname || "Customer";
                const photo = r.reviewerPhoto || r.user?.image;
                return (
                  <div className="flex items-center gap-2.5">
                    {photo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt={name} className="h-9 w-9 rounded-lg object-cover border border-[#DCE5D8]" />
                    )}
                    <div>
                      <p className="font-semibold text-[#174D32]">{name}</p>
                      {r.reviewerRole && <p className="text-xs text-[#4A5D52]">{r.reviewerRole}</p>}
                    </div>
                  </div>
                );
              },
            },
            { key: "product", label: "Product", render: (r) => r.product?.name || "General" },
            { key: "rating", label: "Rating", render: (r) => `${r.rating}/5 ★` },
            {
              key: "comment",
              label: "Review",
              render: (r) => <span className="line-clamp-2 max-w-xs text-xs">{r.comment}</span>,
            },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "pending"} /> },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title="Edit"
                    onClick={() => openEdit(r)}
                    className="rounded-lg p-1.5 text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Approve"
                    onClick={() => handleStatus(r._id, "approved")}
                    className="rounded-lg p-1.5 text-[#397A50] hover:bg-[#E9F1E5] cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Reject"
                    onClick={() => handleStatus(r._id, "rejected")}
                    className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Delete"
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

      <SideDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Testimonial" : "Add Testimonial"}
        subtitle="Displayed in Real Stories, Real Relief"
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Name *</label>
            <input
              type="text"
              required
              value={form.reviewerName}
              onChange={(e) => setForm({ ...form, reviewerName: e.target.value })}
              placeholder="e.g. Rajesh Verma"
              className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
              Profession / City
            </label>
            <input
              type="text"
              value={form.reviewerRole}
              onChange={(e) => setForm({ ...form, reviewerRole: e.target.value })}
              placeholder="e.g. Business Owner, Jaipur"
              className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
              Reviewer Photo
            </label>
            <div className="mt-1 flex items-center gap-3">
              {form.reviewerPhoto && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.reviewerPhoto}
                  alt="Preview"
                  className="h-12 w-12 rounded-xl object-cover border border-[#DCE5D8]"
                />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                className="text-xs text-[#4A5D52]"
              />
            </div>
            {uploadingPhoto && <p className="mt-1 text-xs text-[#397A50]">Uploading...</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Product</label>
              <select
                value={form.product}
                onChange={(e) => setForm({ ...form, product: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              >
                <option value="">General</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Rating</label>
              <select
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Review *</label>
            <textarea
              rows={4}
              required
              value={form.comment}
              onChange={(e) => setForm({ ...form, comment: e.target.value })}
              placeholder="Customer experience..."
              className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
            >
              <option value="approved">Approved (Visible)</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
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
              disabled={saving || uploadingPhoto}
              className="rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </SideDrawer>

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete testimonial?"
        description="This permanently removes the review."
        confirmLabel="Delete"
        confirmTone="danger"
        loading={saving}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default isAuth(ReviewsPage);
