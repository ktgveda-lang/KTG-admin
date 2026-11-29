export function TableSkeleton({ rows = 5, cols = 6 }) {
  return (
    <div className="divide-y divide-[#E2E8E1] p-4">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="flex items-center gap-4 py-3.5">
          {Array.from({ length: cols }).map((__, cIdx) => (
            <div
              key={cIdx}
              className="h-4 flex-1 animate-pulse rounded-md bg-[#E9F1E5]"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-28 animate-pulse rounded-2xl border border-[#E2E8E1] bg-white p-5"
        >
          <div className="h-3 w-24 rounded bg-[#E9F1E5]" />
          <div className="mt-4 h-7 w-20 rounded bg-[#E9F1E5]" />
        </div>
      ))}
    </div>
  );
}
