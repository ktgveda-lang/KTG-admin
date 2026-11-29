import { useEffect, useState } from "react";
import { Copy } from "lucide-react";
import FilterDropdown from "@/components/ui/FilterDropdown";
import SideDrawer from "@/components/ui/SideDrawer";

const ENQUIRY_STATUSES = ["New", "In Progress", "Responded", "Resolved", "Closed"];
const ENQUIRY_PRIORITIES = ["Low", "Medium", "High"];

export default function ContactQueryDrawer({
  query,
  saving,
  onClose,
  onUpdate,
  onCopy,
}) {
  const [notesDraft, setNotesDraft] = useState("");

  useEffect(() => {
    setNotesDraft(query?.adminNotes || "");
  }, [query]);

  return (
    <SideDrawer
      open={Boolean(query)}
      onClose={onClose}
      title={query?.subject || "Query Details"}
      subtitle={query?.enquiryType}
      size="md"
    >
      {query && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#E2E8E1] bg-[#F7F9F7] p-4 space-y-2 text-sm">
            <p className="font-semibold text-[#15241C]">{query.name}</p>
            <div className="flex items-center justify-between">
              <a href={`mailto:${query.email}`} className="text-[#397A50] hover:underline">
                {query.email}
              </a>
              <button
                type="button"
                onClick={() => onCopy(query.email, "Email")}
                className="p-1 text-[#4A5D52] hover:text-[#174D32] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <a href={`tel:${query.phone}`} className="font-mono text-xs text-[#397A50] hover:underline">
                {query.phone}
              </a>
              <button
                type="button"
                onClick={() => onCopy(query.phone, "Phone")}
                className="p-1 text-[#4A5D52] hover:text-[#174D32] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-xs text-[#4A5D52]">
              Submitted: {new Date(query.createdAt).toLocaleString()}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4A5D52]">Message</h3>
            <p className="mt-2 rounded-2xl border border-[#E2E8E1] p-4 text-sm text-[#15241C] whitespace-pre-wrap leading-relaxed">
              {query.message}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Status</label>
              <FilterDropdown
                label="Status"
                value={query.status}
                onChange={(val) => !saving && onUpdate(query._id, { status: val })}
                options={ENQUIRY_STATUSES.map((s) => ({ value: s, label: s }))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52] mb-1">Priority</label>
              <FilterDropdown
                label="Priority"
                value={query.priority}
                onChange={(val) => !saving && onUpdate(query._id, { priority: val })}
                options={ENQUIRY_PRIORITIES.map((p) => ({ value: p, label: p }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
              Internal Admin Notes
            </label>
            <textarea
              rows={4}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Private notes (never shown publicly)..."
              className="w-full rounded-xl border border-[#DCE5D8] p-3 text-sm outline-none focus:border-[#397A50]"
            />
            <button
              type="button"
              disabled={saving}
              onClick={() => onUpdate(query._id, { adminNotes: notesDraft })}
              className="rounded-xl bg-[#174D32] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {saving ? "Saving..." : "Save Internal Notes"}
            </button>
          </div>
        </div>
      )}
    </SideDrawer>
  );
}
