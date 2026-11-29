import { useCallback, useEffect, useState } from "react";
import { Calendar, CheckCircle2, Phone, Send, X } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api } from "@/services/service";
import { LEAD_STATUSES } from "./LeadConstants";

export default function LeadDetailDrawer({
  leadId,
  admins = [],
  onClose,
  onUpdated,
  onCallClick,
  toaster,
  router,
}) {
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const [followDate, setFollowDate] = useState("");
  const [followTime, setFollowTime] = useState("");
  const [convertNotes, setConvertNotes] = useState("");
  const [showConvert, setShowConvert] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadLead = useCallback(async () => {
    if (!leadId) return;
    setLoading(true);
    try {
      const res = await Api("get", `leads/${leadId}`, null, router);
      setLead(res?.data || null);
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load lead" });
    } finally {
      setLoading(false);
    }
  }, [leadId, router, toaster]);

  useEffect(() => {
    loadLead();
  }, [loadLead]);

  if (!leadId) return null;

  const handleStatusChange = async (nextStatus) => {
    setBusy(true);
    try {
      await Api("put", `leads/${lead._id}/status`, { status: nextStatus }, router);
      toaster?.({ type: "success", message: `Status updated to ${nextStatus}` });
      loadLead();
      onUpdated?.();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not update status" });
    } finally {
      setBusy(false);
    }
  };

  const handleAssign = async (assignedTo) => {
    setBusy(true);
    try {
      await Api("put", `leads/${lead._id}`, { assignedTo }, router);
      toaster?.({ type: "success", message: "Lead assignment updated" });
      loadLead();
      onUpdated?.();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not assign lead" });
    } finally {
      setBusy(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setBusy(true);
    try {
      await Api("post", `leads/${lead._id}/notes`, { note }, router);
      setNote("");
      toaster?.({ type: "success", message: "Note added" });
      loadLead();
      onUpdated?.();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not add note" });
    } finally {
      setBusy(false);
    }
  };

  const handleScheduleFollowUp = async (e) => {
    e.preventDefault();
    if (!followDate) return;
    setBusy(true);
    try {
      await Api(
        "post",
        `leads/${lead._id}/follow-ups`,
        { date: followDate, time: followTime },
        router,
      );
      setFollowDate("");
      setFollowTime("");
      toaster?.({ type: "success", message: "Follow-up scheduled" });
      loadLead();
      onUpdated?.();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not schedule follow-up" });
    } finally {
      setBusy(false);
    }
  };

  const handleConvert = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await Api("post", `leads/${lead._id}/convert`, { notes: convertNotes }, router);
      setShowConvert(false);
      setConvertNotes("");
      toaster?.({ type: "success", message: "Lead converted!" });
      loadLead();
      onUpdated?.();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not convert lead" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="h-full w-full max-w-xl bg-white shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8E1] px-6 py-4">
          <div>
            <p className="text-xs font-mono text-[#4A5D52]">{lead?.leadCode || "Lead Details"}</p>
            <h2 className="text-lg font-bold text-[#174D32]">{lead?.fullname || "Loading..."}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 hover:bg-[#F7F9F7] cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading || !lead ? (
            <p className="text-sm text-[#4A5D52]">Loading lead details...</p>
          ) : (
            <>
              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onCallClick?.(lead)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#397A50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2F6642] cursor-pointer"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call ({lead.mobile})
                </button>
                {lead.status !== "Converted" && (
                  <button
                    type="button"
                    onClick={() => setShowConvert((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D32] px-4 py-2 text-xs font-semibold text-white hover:bg-[#113B26] cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Convert Lead
                  </button>
                )}
                <StatusBadge status={lead.status} />
              </div>

              {showConvert && (
                <form onSubmit={handleConvert} className="rounded-xl border border-[#397A50]/30 bg-[#E9F1E5]/50 p-4 space-y-3">
                  <p className="text-xs font-semibold text-[#174D32]">Mark Lead as Converted</p>
                  <textarea
                    rows={2}
                    value={convertNotes}
                    onChange={(e) => setConvertNotes(e.target.value)}
                    placeholder="Conversion notes or product purchased..."
                    className="w-full rounded-xl border border-[#DCE5D8] bg-white p-2.5 text-sm"
                  />
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setShowConvert(false)} className="text-xs px-3 py-1.5">
                      Cancel
                    </button>
                    <button type="submit" disabled={busy} className="rounded-lg bg-[#174D32] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">
                      Confirm Conversion
                    </button>
                  </div>
                </form>
              )}

              {/* Status & Assignment */}
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E2E8E1] bg-[#F7F9F7] p-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#4A5D52]">Status</label>
                  <select
                    disabled={busy}
                    value={lead.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DCE5D8] bg-white px-2.5 py-2 text-sm"
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#4A5D52]">Assigned To</label>
                  <select
                    disabled={busy}
                    value={lead.assignedTo?._id || ""}
                    onChange={(e) => handleAssign(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DCE5D8] bg-white px-2.5 py-2 text-sm"
                  >
                    <option value="">Unassigned</option>
                    {admins.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.fullname}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Customer & Lead Info */}
              <div className="rounded-2xl border border-[#E2E8E1] p-4 space-y-2 text-sm">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4A5D52]">
                  Customer &amp; Lead Info
                </h3>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <p><span className="text-[#4A5D52]">Mobile:</span> {lead.mobile}</p>
                  <p><span className="text-[#4A5D52]">Alt:</span> {lead.alternateMobile || "—"}</p>
                  <p><span className="text-[#4A5D52]">Email:</span> {lead.email || "—"}</p>
                  <p><span className="text-[#4A5D52]">City/State:</span> {[lead.city, lead.state].filter(Boolean).join(", ") || "—"}</p>
                  <p><span className="text-[#4A5D52]">Product:</span> {lead.interestedProduct || "—"}</p>
                  <p><span className="text-[#4A5D52]">Source:</span> {lead.source}</p>
                </div>
                {lead.address && <p><span className="text-[#4A5D52]">Address:</span> {lead.address}</p>}
              </div>

              {/* Schedule Follow-up */}
              <form onSubmit={handleScheduleFollowUp} className="rounded-2xl border border-[#E2E8E1] p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#4A5D52]">
                  <Calendar className="h-3.5 w-3.5 text-[#174D32]" />
                  Schedule Follow-up
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    required
                    value={followDate}
                    onChange={(e) => setFollowDate(e.target.value)}
                    className="rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                  />
                  <input
                    type="time"
                    value={followTime}
                    onChange={(e) => setFollowTime(e.target.value)}
                    className="rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                  />
                </div>
                <button type="submit" disabled={busy} className="rounded-xl bg-[#174D32] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                  Save Follow-up
                </button>
              </form>

              {/* Add Note */}
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add a note to timeline..."
                  className="flex-1 rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm outline-none focus:border-[#397A50]"
                />
                <button type="submit" disabled={busy} className="inline-flex items-center gap-1 rounded-xl bg-[#174D32] px-4 py-2 text-xs font-semibold text-white cursor-pointer">
                  <Send className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>

              {/* Activity Timeline */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-3">
                  Activity Timeline
                </h3>
                <div className="space-y-3 border-l-2 border-[#E9F1E5] pl-4">
                  {(lead.activities || []).map((act, idx) => (
                    <div key={act._id || idx} className="text-xs">
                      <p className="font-semibold text-[#174D32]">{act.type}</p>
                      <p className="text-[#15241C]">{act.description}</p>
                      <p className="text-[11px] text-[#4A5D52]">
                        {act.actor?.fullname || "Admin"} &bull;{" "}
                        {new Date(act.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
