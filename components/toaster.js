export default function Toaster({ type, message }) {
  const styles =
    type === "error"
      ? "border-red-300 bg-red-50 text-red-800"
      : type === "success"
        ? "border-emerald-300 bg-emerald-50 text-emerald-900"
        : "border-amber-300 bg-amber-50 text-amber-900";

  return (
    <div className={`rounded-xl border px-4 py-3 shadow-lg text-sm font-medium ${styles}`}>
      {message}
    </div>
  );
}
