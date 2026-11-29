import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#4A5D52]">
      <Link href="/" className="hover:text-[#174D32] font-medium">
        Admin
      </Link>
      {items.map((item, idx) => (
        <span key={idx} className="flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-[#4A5D52]/60" />
          {item.href ? (
            <Link href={item.href} className="hover:text-[#174D32] font-medium">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-[#174D32]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
