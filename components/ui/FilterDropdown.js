export default function FilterDropdown({
  label,
  value,
  onChange,
  options = [],
  className = "",
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`rounded-xl border border-[#DCE5D8] bg-white px-3 py-2 text-sm text-[#15241C] outline-none focus:border-[#397A50] ${className}`}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
