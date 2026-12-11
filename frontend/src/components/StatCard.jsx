// components/StatCard.jsx - dashboard number card
export default function StatCard({ title, value, icon: Icon, color = 'indigo', hint }) {
  const palette = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    sky: 'bg-sky-50 text-sky-600',
    violet: 'bg-violet-50 text-violet-600',
  };
  return (
    <div className="card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">{title}</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{value}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${palette[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {hint && <p className="mt-3 truncate text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
