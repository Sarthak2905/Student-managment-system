// pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Users, UserCheck, BookOpen, Building2, UserPlus, ArrowRight, Plus, RefreshCw, GraduationCap,
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import { getDashboardStats } from '../services/dashboardService';
import { getErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import PageHeader from '../components/PageHeader';
import { Skeleton } from '../components/Loader';
import { formatDate } from '../utils/format';
import useDocumentTitle from '../hooks/useDocumentTitle';

const GENDER_COLORS = { Male: '#4f46e5', Female: '#0ea5e9', Other: '#a78bfa' };
const BAR_COLORS = ['#4f46e5', '#6366f1', '#3b82f6', '#0ea5e9', '#8b5cf6', '#06b6d4'];

const tooltipStyle = { borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13, boxShadow: '0 4px 12px rgba(15,23,42,.08)' };

function ChartCard({ title, subtitle, children, className = '' }) {
  return (
    <div className={`card p-4 sm:p-5 ${className}`}>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

export default function Dashboard() {
  useDocumentTitle('Dashboard');
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getDashboardStats()
      .then(setData)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  // Load stats once when the page opens
  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const stats = data?.stats;
  const charts = data?.charts;
  const hasStudents = stats?.totalStudents > 0;

  const quickActions = [
    { label: 'Add Student', icon: UserPlus, to: '/students/new', color: 'bg-indigo-50 text-indigo-600' },
    { label: 'View Students', icon: Users, to: '/students', color: 'bg-sky-50 text-sky-600' },
    { label: 'Add Course', icon: BookOpen, to: '/courses?new=1', color: 'bg-violet-50 text-violet-600' },
    { label: 'Add Department', icon: Building2, to: '/departments?new=1', color: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of students, courses and departments."
        actions={
          <button onClick={load} className="btn-secondary" disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        }
      />

      {/* Stat cards: 2 per row on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {loading && !data ? (
          [...Array(4)].map((_, i) => <Skeleton key={i} className="h-[104px] rounded-2xl sm:h-[124px]" />)
        ) : (
          <>
            <StatCard title="Total Students" value={stats?.totalStudents ?? 0} icon={Users} color="indigo" hint="All registered students" />
            <StatCard title="Active Students" value={stats?.activeStudents ?? 0} icon={UserCheck} color="emerald" hint={`${stats?.inactiveStudents ?? 0} inactive`} />
            <StatCard title="Total Courses" value={stats?.totalCourses ?? 0} icon={BookOpen} color="violet" hint="Programmes offered" />
            <StatCard title="Departments" value={stats?.totalDepartments ?? 0} icon={Building2} color="sky" hint="Academic departments" />
          </>
        )}
      </div>

      {/* Quick actions */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {quickActions.map(({ label, icon: Icon, to, color }) => (
          <button key={label} onClick={() => navigate(to)} className="card group flex items-center gap-3 p-3.5 text-left transition hover:border-indigo-200 hover:shadow-md sm:p-4">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}><Icon className="h-5 w-5" /></span>
            <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">{label}</span>
          </button>
        ))}
      </div>

      {loading && !data ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : !hasStudents ? (
        <div className="card mt-6">
          <EmptyState
            icon={GraduationCap}
            title="No students yet"
            message="Charts and statistics will appear here once you add students. Start by creating a department and a course."
            action={<Link to="/students/new" className="btn-primary"><Plus className="h-4 w-4" /> Add your first student</Link>}
          />
        </div>
      ) : (
        <>
          {/* Charts row */}
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <ChartCard title="Admissions" subtitle="New students in the last 6 months" className="lg:col-span-2">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={charts.monthly} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="admGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v, 'Students']} />
                    <Area type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={2.5} fill="url(#admGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard title="Student Statistics" subtitle="Gender distribution">
              <div className="relative h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={charts.gender.filter((g) => g.count > 0)} dataKey="count" nameKey="name" innerRadius="62%" outerRadius="90%" paddingAngle={3} stroke="none">
                      {charts.gender.filter((g) => g.count > 0).map((g) => <Cell key={g.name} fill={GENDER_COLORS[g.name]} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-semibold text-slate-900">{stats.totalStudents}</span>
                  <span className="text-xs text-slate-500">Students</span>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                {charts.gender.map((g) => (
                  <div key={g.name} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: GENDER_COLORS[g.name] }} /> {g.name}
                    </span>
                    <span className="font-medium text-slate-800">
                      {g.count} <span className="text-xs font-normal text-slate-400">({Math.round((g.count / stats.totalStudents) * 100)}%)</span>
                    </span>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-5">
            {/* Course distribution */}
            <ChartCard title="Course Distribution" subtitle="Students enrolled per course" className="lg:col-span-2">
              <div style={{ height: Math.max(180, charts.courses.length * 44) }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.courses} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="code" width={70} tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f8fafc' }} formatter={(v) => [v, 'Students']} labelFormatter={(code) => charts.courses.find((c) => c.code === code)?.name || code} />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={20}>
                      {charts.courses.map((c, i) => <Cell key={c.code} fill={BAR_COLORS[i % BAR_COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* Recently added students */}
            <div className="card lg:col-span-3">
              <div className="flex items-center justify-between px-4 pb-2 pt-4 sm:px-5 sm:pt-5">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Recently Added Students</h3>
                  <p className="text-xs text-slate-500">Latest 5 admissions</p>
                </div>
                <Link to="/students" className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700">
                  View all <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <ul className="divide-y divide-slate-100">
                {data.recentStudents.map((s) => (
                  <li key={s._id}>
                    <Link to={`/students/${s._id}`} className="flex items-center gap-3 px-4 py-3 transition hover:bg-slate-50 sm:px-5">
                      <Avatar name={s.fullName} src={s.profileImage} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800">{s.fullName}</p>
                        <p className="truncate text-xs text-slate-500">{s.studentId} · {s.course?.code}</p>
                      </div>
                      <div className="hidden text-right sm:block">
                        <StatusBadge status={s.status} />
                        <p className="mt-1 text-xs text-slate-400">{formatDate(s.createdAt)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
