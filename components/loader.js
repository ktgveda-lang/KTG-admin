export default function Loader({ open }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[1px]">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#D8F3DC] border-t-[#1B4332]" />
    </div>
  );
}
