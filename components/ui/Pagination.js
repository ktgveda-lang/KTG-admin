import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  page = 1,
  totalPages = 1,
  total = 0,
  limit = 20,
  onPageChange,
  onLimitChange,
}) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#E2E8E1] px-4 py-3 text-xs text-[#4A5D52]">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span>
          Showing page <strong className="text-[#15241C]">{page}</strong> of{" "}
          <strong className="text-[#15241C]">{Math.max(1, totalPages)}</strong> ({total} total)
        </span>
        {onLimitChange && (
          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            aria-label="Rows per page"
            className="ml-2 rounded-lg border border-[#DCE5D8] bg-white px-2 py-1 text-xs text-[#15241C] outline-none focus:border-[#397A50]"
          >
            {[10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#DCE5D8] bg-white px-3 py-1.5 font-medium text-[#15241C] hover:bg-[#F7F9F7] disabled:opacity-45 cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#DCE5D8] bg-white px-3 py-1.5 font-medium text-[#15241C] hover:bg-[#F7F9F7] disabled:opacity-45 cursor-pointer"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
