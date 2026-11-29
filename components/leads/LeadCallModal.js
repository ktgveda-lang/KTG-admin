import { useState } from "react";
import { Phone, X } from "lucide-react";
import { Api } from "@/services/service";
import { CALL_OUTCOMES, LEAD_STATUSES } from "./LeadConstants";

export default function LeadCallModal({ open, lead, onClose, onSaved, toaster, router }) {
  const [outcome, setOutcome] = useState("Connected");
  const [notes, setNotes] = useState("");
  const [nextStatus, setNextStatus] = useState("");
  const [nextFollowUpDate, setNextFollowUpDate] = useState("");
  const [nextFollowUpTime, setNextFollowUpTime] = useState("");
  const [saving, setSaving] = useState(false);

  if (!open || !lead) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Api(
        "post",
        `leads/${lead._id}/calls`,
        {
          outcome,
          notes,
          ...(nextStatus ? { nextStatus } : {}),
          ...(nextFollowUpDate ? { nextFollowUpDate, nextFollowUpTime } : {}),
        },
        router,
      );
      toaster?.({ type: "success", message: "Call outcome logged" });
      setNotes("");
      setNextStatus("");
      setNextFollowUpDate("");
      setNextFollowUpTime("");
      onSaved?.();
      onClose();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to log call" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xl space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#174D32]">Call {lead.fullname}</h2>
            <p className="text-sm font-mono text-[#4A5D52]">{lead.mobile}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-[#F7F9F7] cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <a
          href={`tel:${lead.mobile}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#397A50] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2E6541]"
        >
          <Phone className="h-4 w-4" />
          Open Phone App ({lead.mobile})
        </a>

        <form onSubmit={handleSubmit} className="space-y-3 border-t border-[#E2E8E1] pt-3">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Call Outcome</label>
            <select
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
            >
              {CALL_OUTCOMES.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Update Lead Status (optional)</label>
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
            >
              <option value="">Keep current ({lead.status})</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Next Follow-up</label>
              <input
                type="date"
                value={nextFollowUpDate}
                onChange={(e) => setNextFollowUpDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Time</label>
              <input
                type="time"
                value={nextFollowUpTime}
                onChange={(e) => setNextFollowUpTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Call Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Summary of conversation..."
              className="mt-1 w-full rounded-xl border border-[#DCE5D8] p-2.5 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#DCE5D8] px-4 py-2 text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              {saving ? "Saving..." : "Save Call Log"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
