import { useEffect, useState } from "react";
import { X } from "lucide-react";

export default function ConfirmationModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  confirmTone = "primary",
  requireReason = false,
  reasonLabel = "Reason",
  reasonPlaceholder = "Enter reason for this action...",
  loading = false,
  onConfirm,
  onClose,
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setReason("");
    setError("");
    const onKey = (e) => {
      if (e.key === "Escape" && !loading) onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, loading, onClose]);

  if (!open) return null;

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) {
      setError("Please provide a reason before continuing.");
      return;
    }
    onConfirm(reason.trim());
  };

  const confirmClass =
    confirmTone === "danger"
      ? "bg-red-600 hover:bg-red-700 text-white"
      : "bg-[#174D32] hover:bg-[#113B26] text-white";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#15241C]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#4A5D52] hover:bg-[#F7F9F7] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {description && <p className="mt-2 text-sm text-[#4A5D52]">{description}</p>}

        {requireReason && (
          <div className="mt-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52]">
              {reasonLabel} *
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError("");
              }}
              placeholder={reasonPlaceholder}
              className="mt-1.5 w-full rounded-xl border border-[#DCE5D8] bg-[#F7F9F7] px-3 py-2 text-sm text-[#15241C] outline-none focus:border-[#397A50] focus:bg-white"
            />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-xl border border-[#DCE5D8] px-4 py-2 text-sm font-medium text-[#15241C] hover:bg-[#F7F9F7] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleConfirm}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-60 cursor-pointer ${confirmClass}`}
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
