const STATUS_STYLES = {
  active: "bg-[#E9F1E5] text-[#174D32] border-[#397A50]/20",
  approved: "bg-[#E9F1E5] text-[#174D32] border-[#397A50]/20",
  delivered: "bg-[#E9F1E5] text-[#174D32] border-[#397A50]/20",
  completed: "bg-[#E9F1E5] text-[#174D32] border-[#397A50]/20",
  paid: "bg-[#E9F1E5] text-[#174D32] border-[#397A50]/20",
  replied: "bg-[#E9F1E5] text-[#174D32] border-[#397A50]/20",
  published: "bg-[#E9F1E5] text-[#174D32] border-[#397A50]/20",
  converted: "bg-[#E9F1E5] text-[#174D32] border-[#397A50]/20",
  interested: "bg-emerald-50 text-emerald-800 border-emerald-200",
  contacted: "bg-sky-50 text-sky-800 border-sky-200",
  "follow-up required": "bg-[#E9F1E5] text-[#174D32] border-[#DCE5D8]",
  scheduled: "bg-indigo-50 text-indigo-800 border-indigo-200",
  "not interested": "bg-slate-100 text-slate-700 border-slate-200",
  lost: "bg-red-50 text-red-700 border-red-200",
  missed: "bg-red-50 text-red-700 border-red-200",
  "in progress": "bg-blue-50 text-blue-800 border-blue-200",
  responded: "bg-sky-50 text-sky-800 border-sky-200",
  resolved: "bg-[#E9F1E5] text-[#174D32] border-[#397A50]/20",
  closed: "bg-slate-100 text-slate-700 border-slate-200",
  low: "bg-slate-100 text-slate-700 border-slate-200",
  medium: "bg-slate-100 text-slate-700 border-slate-200",
  high: "bg-red-50 text-red-700 border-red-200",

  pending: "bg-slate-100 text-slate-700 border-slate-200",
  processing: "bg-blue-50 text-blue-800 border-blue-200",
  shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
  out_for_delivery: "bg-teal-50 text-teal-800 border-teal-200",
  placed: "bg-[#E9F1E5] text-[#174D32] border-[#DCE5D8]",
  new: "bg-[#E9F1E5] text-[#174D32] border-[#DCE5D8]",
  read: "bg-slate-100 text-slate-700 border-slate-200",
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  deactivated: "bg-slate-100 text-slate-700 border-slate-200",
  inactive: "bg-slate-100 text-slate-700 border-slate-200",

  suspended: "bg-red-50 text-red-700 border-red-200",
  blocked: "bg-red-50 text-red-700 border-red-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  failed: "bg-red-50 text-red-700 border-red-200",
};

export default function StatusBadge({ status, label }) {
  const key = String(status || "inactive").toLowerCase();
  const tone = STATUS_STYLES[key] || "bg-slate-100 text-slate-700 border-slate-200";
  const text = label || String(status || "Unknown").replace(/_/g, " ");

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${tone}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {text}
    </span>
  );
}
