import {
  CheckCircle2,
  Clock,
  Flame,
  PhoneCall,
  Sparkles,
  ThumbsDown,
  Users,
  XCircle,
} from "lucide-react";

export default function LeadStatsBar({ stats, loading }) {
  const byStatus = stats?.byStatus || {};

  const cards = [
    { label: "Total Leads", value: stats?.total ?? 0, icon: Users, tone: "green" },
    { label: "New Leads", value: byStatus["New"] ?? 0, icon: Sparkles, tone: "green" },
    { label: "Contacted", value: byStatus["Contacted"] ?? 0, icon: PhoneCall, tone: "blue" },
    { label: "Interested", value: byStatus["Interested"] ?? 0, icon: Flame, tone: "green" },
    {
      label: "Follow-up Pending",
      value: byStatus["Follow-up Required"] ?? 0,
      icon: Clock,
      tone: "amber",
    },
    { label: "Converted", value: byStatus["Converted"] ?? 0, icon: CheckCircle2, tone: "green" },
    { label: "Not Interested", value: byStatus["Not Interested"] ?? 0, icon: ThumbsDown, tone: "slate" },
    { label: "Lost Leads", value: byStatus["Lost"] ?? 0, icon: XCircle, tone: "red" },
  ];

  if (loading && !stats) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="h-24 animate-pulse rounded-2xl border border-[#E2E8E1] bg-white p-4" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const iconTone =
          card.tone === "amber"
            ? "bg-amber-50 text-amber-700"
            : card.tone === "red"
              ? "bg-red-50 text-red-700"
              : card.tone === "slate"
                ? "bg-slate-100 text-slate-600"
                : card.tone === "blue"
                  ? "bg-sky-50 text-sky-700"
                  : "bg-[#E9F1E5] text-[#174D32]";

        return (
          <div
            key={card.label}
            className="rounded-2xl border border-[#E2E8E1] bg-white p-3.5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#4A5D52] truncate">
                {card.label}
              </span>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconTone}`}>
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2 text-xl font-bold text-[#15241C]">{card.value}</p>
          </div>
        );
      })}
    </div>
  );
}
