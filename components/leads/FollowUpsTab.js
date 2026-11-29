import { CheckCircle2, Phone } from "lucide-react";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import StatusBadge from "@/components/ui/StatusBadge";

export default function FollowUpsTab({
  stats,
  loading,
  followUps,
  followUpFilter,
  onFilterChange,
  onCallClick,
  onMarkFollowUp,
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          ["today", "Today's Follow-ups", stats?.followUps?.today ?? 0],
          ["upcoming", "Upcoming", stats?.followUps?.upcoming ?? 0],
          ["overdue", "Overdue", stats?.followUps?.overdue ?? 0],
          ["completed", "Completed", stats?.followUps?.completed ?? 0],
        ].map(([key, label, count]) => (
          <button
            key={key}
            type="button"
            onClick={() => onFilterChange(key)}
            className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
              followUpFilter === key
                ? "border-[#174D32] bg-[#E9F1E5]/60"
                : "border-[#E2E8E1] bg-white"
            }`}
          >
            <p className="text-xs text-[#4A5D52]">{label}</p>
            <p className="mt-1 text-xl font-bold text-[#174D32]">{count}</p>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={followUps}
          emptyTitle="No follow-ups in this view"
          columns={[
            {
              key: "fullname",
              label: "Customer",
              render: (r) => <span className="font-semibold text-[#174D32]">{r.fullname}</span>,
            },
            {
              key: "mobile",
              label: "Mobile",
              render: (r) => (
                <a href={`tel:${r.mobile}`} className="font-mono text-xs text-[#397A50] hover:underline">
                  {r.mobile}
                </a>
              ),
            },
            {
              key: "status",
              label: "Lead Status",
              render: (r) => <StatusBadge status={r.status} />,
            },
            {
              key: "nextFollowUpAt",
              label: "Follow-up Date",
              render: (r) => {
                const isOverdue =
                  r.followUpStatus === "scheduled" &&
                  r.nextFollowUpAt &&
                  new Date(r.nextFollowUpAt) < new Date(new Date().setHours(0, 0, 0, 0));
                return (
                  <div className="flex items-center gap-2">
                    <span className="text-xs">
                      {r.nextFollowUpAt ? new Date(r.nextFollowUpAt).toLocaleDateString() : "—"}{" "}
                      {r.followUpTime || ""}
                    </span>
                    {isOverdue && (
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                        Overdue
                      </span>
                    )}
                  </div>
                );
              },
            },
            {
              key: "assignedTo",
              label: "Assigned",
              render: (r) => r.assignedTo?.fullname || "Unassigned",
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onCallClick(r)}
                    className="rounded-lg p-1.5 text-[#397A50] hover:bg-[#E9F1E5] cursor-pointer"
                    title="Call"
                  >
                    <Phone className="h-4 w-4" />
                  </button>
                  {r.followUpStatus !== "completed" && (
                    <button
                      type="button"
                      onClick={() => onMarkFollowUp(r, "completed")}
                      className="rounded-lg p-1.5 text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                      title="Mark Completed"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
