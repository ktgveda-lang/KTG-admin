import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api } from "@/services/service";

function ReviewsPage({ toaster }) {
  const router = useRouter();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Api("get", "reviews", null, router);
      setReviews(Array.isArray(res?.data) ? res.data : res?.data?.reviews || []);
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load reviews" });
    } finally {
      setLoading(false);
    }
  }, [router, toaster]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleStatus = async (id, status) => {
    try {
      await Api("put", `reviews/${id}/status`, { status }, router);
      toaster?.({ type: "success", message: `Review ${status}` });
      loadReviews();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to update review" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs items={[{ label: "Reviews" }]} />
        <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Reviews &amp; Testimonials</h1>
        <p className="text-sm text-[#4A5D52]">Moderate customer product reviews.</p>
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={reviews}
          emptyTitle="No reviews yet"
          columns={[
            { key: "user", label: "Customer", render: (r) => r.user?.fullname || "Customer" },
            { key: "product", label: "Product", render: (r) => r.product?.name || "—" },
            { key: "rating", label: "Rating", render: (r) => `${r.rating}/5` },
            { key: "comment", label: "Review", render: (r) => <span className="line-clamp-2 max-w-xs">{r.comment}</span> },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "pending"} /> },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    title="Approve"
                    onClick={() => handleStatus(r._id, "approved")}
                    className="rounded-lg p-1.5 text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Reject"
                    onClick={() => handleStatus(r._id, "rejected")}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}

export default isAuth(ReviewsPage);
