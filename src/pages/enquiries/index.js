import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api } from "@/services/service";

function EnquiriesPage({ toaster }) {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeItem, setActiveItem] = useState(null);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Api("get", "faq-questions", null, router);
      setItems(Array.isArray(res?.data) ? res.data : res?.data?.questions || []);
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load enquiries" });
    } finally {
      setLoading(false);
    }
  }, [router, toaster]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const handleRespond = async (e) => {
    e.preventDefault();
    if (!activeItem || !reply.trim()) return;
    setSending(true);
    try {
      await Api("post", `faq-questions/${activeItem._id}/respond`, { reply: reply.trim() }, router);
      toaster?.({ type: "success", message: "Response sent" });
      setActiveItem(null);
      setReply("");
      loadEnquiries();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to send response" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs items={[{ label: "Enquiries" }]} />
        <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Enquiries &amp; Contact Messages</h1>
        <p className="text-sm text-[#4A5D52]">Review and respond to customer questions.</p>
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={items}
          emptyTitle="No enquiries yet"
          columns={[
            { key: "name", label: "Name", render: (r) => <span className="font-medium">{r.name || r.fullname || "Visitor"}</span> },
            { key: "email", label: "Email" },
            { key: "message", label: "Message", render: (r) => <span className="line-clamp-2 max-w-xs">{r.message || r.question}</span> },
            { key: "createdAt", label: "Date", render: (r) => new Date(r.createdAt).toLocaleDateString() },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status || "new"} /> },
            {
              key: "actions",
              label: "Action",
              render: (r) => (
                <button
                  type="button"
                  onClick={() => {
                    setActiveItem(r);
                    setReply("");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Reply
                </button>
              ),
            },
          ]}
        />
      </div>

      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleRespond}
            className="w-full max-w-md rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xl space-y-4"
          >
            <h2 className="text-lg font-semibold text-[#174D32]">Reply to {activeItem.name || activeItem.email}</h2>
            <p className="rounded-xl bg-[#F7F9F7] p-3 text-xs text-[#4A5D52]">
              {activeItem.message || activeItem.question}
            </p>
            <textarea
              required
              rows={4}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write your response..."
              className="w-full rounded-xl border border-[#DCE5D8] p-3 text-sm outline-none focus:border-[#397A50]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="rounded-xl border border-[#DCE5D8] px-4 py-2 text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                {sending ? "Sending..." : "Send Reply"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default isAuth(EnquiriesPage);
