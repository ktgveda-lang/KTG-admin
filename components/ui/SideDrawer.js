import { useEffect } from "react";
import { X } from "lucide-react";

const SIZE_CLASSES = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export default function SideDrawer({
  open,
  onClose,
  title,
  subtitle,
  size = "md",
  children,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={`h-full w-full ${SIZE_CLASSES[size] || SIZE_CLASSES.md} bg-white shadow-2xl flex flex-col overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8E1] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            {subtitle && (
              <p className="text-xs font-semibold uppercase tracking-wider text-[#397A50]">
                {subtitle}
              </p>
            )}
            <h2 className="text-base sm:text-lg font-bold text-[#174D32] truncate">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#4A5D52] hover:bg-[#F7F9F7] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
