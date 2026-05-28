export default function Loading({ label = "Loading" }) {
  return (
    <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
      <span className="h-4 w-4 animate-spin border-2 border-slate-300 border-t-emerald-700" style={{ borderRadius: 999 }} />
      {label}
    </div>
  );
}
