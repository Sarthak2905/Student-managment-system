// components/Topbar.jsx - top navigation bar with menu button and admin dropdown
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Plus, ChevronDown, UserCircle, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

export default function Topbar({ onMenuClick }) {
  const { admin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close the dropdown when clicking outside it
  useEffect(() => {
    const handler = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md sm:px-6">
      <button onClick={onMenuClick} className="btn-ghost -ml-1 lg:hidden" aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-slate-500">
          Welcome back, <span className="font-semibold text-slate-800">{admin?.name?.split(' ')[0]}</span> 👋
        </p>
      </div>

      <Link to="/students/new" className="btn-primary hidden px-3.5 py-2 sm:inline-flex">
        <Plus className="h-4 w-4" /> Add Student
      </Link>

      <div className="relative" ref={ref}>
        <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-xl p-1 pr-2 transition hover:bg-slate-100" aria-label="Account menu">
          <Avatar name={admin?.name} size="h-8 w-8 text-xs" />
          <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
        </button>
        {open && (
          <div className="animate-pop-in absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
            <div className="border-b border-slate-100 px-4 py-3">
              <p className="truncate text-sm font-semibold text-slate-800">{admin?.name}</p>
              <p className="truncate text-xs text-slate-500">{admin?.email}</p>
            </div>
            <Link to="/profile" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
              <UserCircle className="h-4 w-4" /> My Profile
            </Link>
            <button onClick={logout} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
