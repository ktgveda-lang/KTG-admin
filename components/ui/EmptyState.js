import { Inbox } from "lucide-react";

export default function EmptyState({
  title = "No records found",
  description = "Try adjusting your search or filter criteria.",
  action,
  icon: Icon = Inbox,
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E9F1E5] text-[#174D32]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-[#15241C]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[#4A5D52]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
