import { ArrowDown, ArrowUp } from "lucide-react";
import EmptyState from "./EmptyState";
import { TableSkeleton } from "./LoadingSkeleton";

export default function ReusableDataTable({
  columns = [],
  data = [],
  loading = false,
  sortBy,
  sortOrder,
  onSort,
  emptyTitle,
  emptyDescription,
  rowKey = "_id",
  onRowClick,
}) {
  if (loading) {
    return <TableSkeleton rows={6} cols={columns.length || 5} />;
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="w-full">
      {/* Mobile Card View (< 768px) */}
      <div className="md:hidden divide-y divide-[#E2E8E1] bg-white">
        {data.map((row, idx) => (
          <div
            key={row[rowKey] || idx}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`p-4 space-y-2.5 text-sm ${
              onRowClick ? "cursor-pointer active:bg-[#F8F5E9]/60" : ""
            }`}
          >
            {columns.map((col) => (
              <div
                key={col.key}
                className="flex items-start justify-between gap-3"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4A5D52] shrink-0 pt-0.5">
                  {col.label}
                </span>
                <div className="text-right text-[#15241C] min-w-0 break-words">
                  {col.render ? col.render(row) : row[col.key] ?? "—"}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Desktop Table View (>= 768px) */}
      <div className="hidden md:block w-full overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E2E8E1] bg-[#F7F9F7] text-xs font-semibold uppercase tracking-wider text-[#4A5D52]">
              {columns.map((col) => {
                const isSorted = col.sortable && sortBy === col.key;
                return (
                  <th key={col.key} className={`px-4 py-3.5 whitespace-nowrap ${col.className || ""}`}>
                    {col.sortable && onSort ? (
                      <button
                        type="button"
                        onClick={() => onSort(col.key)}
                        className="inline-flex items-center gap-1 hover:text-[#174D32] cursor-pointer"
                      >
                        <span>{col.label}</span>
                        {isSorted &&
                          (sortOrder === "asc" ? (
                            <ArrowUp className="h-3.5 w-3.5 text-[#174D32]" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-[#174D32]" />
                          ))}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8E1] bg-white">
            {data.map((row, idx) => (
              <tr
                key={row[rowKey] || idx}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors hover:bg-[#F8F5E9]/50 ${
                  onRowClick ? "cursor-pointer" : ""
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 text-[#15241C] align-middle ${col.cellClassName || ""}`}
                  >
                    {col.render ? col.render(row) : row[col.key] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
