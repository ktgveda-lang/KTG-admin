import { useState } from "react";
import { Phone, SkipForward, X } from "lucide-react";
import { Api } from "@/services/service";
import { CALL_OUTCOMES } from "./LeadConstants";

export default function BulkCallQueueModal({ open, leads = [], onClose, onCompleted, toaster, router }) {
  const [index, setIndex] = useState(0);
  const [outcome, setOutcome] = useState("Connected");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  if (!open || !leads.length) return null;

  const current = leads[index];
  if (!current) return null;

  const advance = () => {
    setNotes("");
    if (index + 1 < leads.length) {
      setIndex((i) => i + 1);
    } else {
      onCompleted?.();
      setIndex(0);
      onClose();
    }
  };

  const handleLogAndNext = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Api("post", `leads/${current._id}/calls`, { outcome, notes }, router);
      toaster?.({ type: "success", message: `Logged call for ${current.fullname}` });
      advance();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to log call" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E8E1] pb-3">
          <div>
            <h2 className="text-base font-semibold text-[#174D32]">Bulk Calling Queue</h2>
            <p className="text-xs text-[#4A5D52]">
              Lead {index + 1} of {leads.length}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-[#F7F9F7] cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-xl bg-[#F7F9F7] p-4">
          <p className="text-lg font-bold text-[#15241C]">{current.fullname}</p>
          <p className="text-sm font-mono text-[#397A50]">{current.mobile}</p>
          {current.interestedProduct && (
            <p className="mt-1 text-xs text-[#4A5D52]">Product: {current.interestedProduct}</p>
          )}
        </div>

        <a
          href={`tel:${current.mobile}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#397A50] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2F6642]"
        >
          <Phone className="h-4 w-4" />
          Call {current.fullname} Now
        </a>

        <form onSubmit={handleLogAndNext} className="space-y-3">
          <select
            value={outcome}
            onChange={(e) => setOutcome(e.target.value)}
            className="w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
          >
            {CALL_OUTCOMES.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Call notes..."
            className="w-full rounded-xl border border-[#DCE5D8] p-2.5 text-sm"
          />
          <div className="flex justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={advance}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5D8] px-3.5 py-2 text-xs font-medium cursor-pointer"
            >
              <SkipForward className="h-3.5 w-3.5" />
              Skip
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              {saving ? "Saving..." : index + 1 < leads.length ? "Save & Call Next" : "Save & Finish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
