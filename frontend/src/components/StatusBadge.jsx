// components/StatusBadge.jsx
export default function StatusBadge({ status }) {
  const active = status === 'Active';
  return (
    <span className={`badge ${active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
      {status}
    </span>
  );
}
