// components/Sidebar.jsx
// Fixed on desktop (lg+). On mobile it becomes a slide-out drawer.
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, UserPlus, BookOpen, Building2, UserCircle, LogOut, GraduationCap, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/students', label: 'Students', icon: Users, end: true },
  { to: '/students/new', label: 'Add Student', icon: UserPlus },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/departments', label: 'Departments', icon: Building2 },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

function SidebarContent({ onNavigate, onLogout }) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center gap-2.5 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-md shadow-indigo-500/30">
          <GraduationCap className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[15px] font-semibold leading-tight text-slate-900">EduManage</p>
          <p className="text-[11px] text-slate-500">Student Management</p>
        </div>
      </div>

      {/* Links */}
      <nav className="scroll-thin flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Menu</p>
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600">
          <LogOut className="h-[18px] w-[18px]" /> Logout
        </button>
      </div>
    </div>
  );
}

export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <SidebarContent onLogout={logout} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="animate-fade-in absolute inset-0 bg-slate-900/40" onClick={onClose} />
          <aside className="relative h-full w-72 max-w-[85%] bg-white shadow-xl" style={{ animation: 'slide-in .22s ease-out' }}>
            <button onClick={onClose} className="btn-ghost absolute right-3 top-3.5" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={onClose} onLogout={logout} />
          </aside>
        </div>
      )}
    </>
  );
}
