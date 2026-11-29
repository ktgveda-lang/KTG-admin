import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export default function FilterDropdown({
  label,
  value,
  onChange,
  options = [],
  className = "",
  size = "md",
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const selected = options.find((o) => String(o.value) === String(value));
  const displayLabel = selected?.label || label || "Select";
  const padClass = size === "sm" ? "px-2.5 py-1.5 text-xs" : "px-3.5 py-2 text-sm";

  const selectedIndex = options.findIndex((o) => String(o.value) === String(value));

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      else if (options.length) {
        const next = options[(selectedIndex + 1) % options.length];
        onChange(next.value);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      else if (options.length) {
        const prev = options[(selectedIndex - 1 + options.length) % options.length];
        onChange(prev.value);
      }
    }
  };

  return (
    <div ref={rootRef} onKeyDown={handleKeyDown} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border bg-white text-[#15241C] transition cursor-pointer ${
          open ? "border-[#397A50] ring-2 ring-[#E9F1E5]" : "border-[#DCE5D8] hover:border-[#397A50]/60"
        } ${padClass}`}
      >
        <span className="truncate">{displayLabel}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#4A5D52] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-40 mt-1.5 min-w-[170px] max-h-60 overflow-y-auto rounded-xl border border-[#DCE5D8] bg-white p-1.5 shadow-lg">
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition cursor-pointer ${
                  isSelected
                    ? "bg-[#E9F1E5] font-semibold text-[#174D32]"
                    : "text-[#15241C] hover:bg-[#F7F9F7]"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#174D32]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
