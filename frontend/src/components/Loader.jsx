// components/Loader.jsx - spinners and skeletons for loading states
import { Loader2 } from 'lucide-react';

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3 text-slate-500">
        <Spinner className="h-8 w-8 text-indigo-600" />
        <p className="text-sm">Loading…</p>
      </div>
    </div>
  );
}

export function PageLoader({ text = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center py-20 text-slate-500" role="status">
      <Spinner className="h-6 w-6 text-indigo-600" />
      <span className="ml-3 text-sm">{text}</span>
    </div>
  );
}

// Grey placeholder blocks shown while data loads
export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/70 ${className}`} />;
}
