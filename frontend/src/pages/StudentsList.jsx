// pages/StudentsList.jsx
// Lists students with search, filters, pagination and delete.
// Desktop shows a table; mobile shows cards (not just a shrunk table).
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Eye, Pencil, Trash2, SlidersHorizontal, X, Users, Mail, Phone } from 'lucide-react';
import { deleteStudent, getStudents } from '../services/studentService';
import { getCourses } from '../services/courseService';
import { getDepartments } from '../services/departmentService';
import { getErrorMessage } from '../services/api';
import PageHeader from '../components/PageHeader';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import { Skeleton } from '../components/Loader';
import useDebounce from '../hooks/useDebounce';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { formatDate } from '../utils/format';

const LIMIT = 10;
const emptyFilters = { course: '', gender: '', department: '', status: '' };

export default function StudentsList() {
  useDocumentTitle('Students');
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const [result, setResult] = useState({ students: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search);
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  // Load dropdown options once
  useEffect(() => {
    Promise.all([getCourses(), getDepartments()])
      .then(([c, d]) => { setCourses(c); setDepartments(d); })
      .catch((err) => toast.error(getErrorMessage(err)));
  }, []);

  const fetchStudents = useCallback(() => {
    setLoading(true);
    const params = { page, limit: LIMIT, sort, search: debouncedSearch || undefined };
    Object.entries(filters).forEach(([k, v]) => v && (params[k] = v));
    return getStudents(params)
      .then(setResult)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page, sort, debouncedSearch, filters]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  // Go back to page 1 whenever search/filters change
  useEffect(() => { setPage(1); }, [debouncedSearch, filters, sort]);

  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }));
  const clearAll = () => { setFilters(emptyFilters); setSearch(''); };

  // When a department is picked, only show its courses in the course filter
  const courseOptions = filters.department ? courses.filter((c) => c.department?._id === filters.department) : courses;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteStudent(toDelete._id);
      toast.success(`${toDelete.fullName} deleted`);
      setToDelete(null);
      // If we deleted the last row on this page, go back one page
      if (result.students.length === 1 && page > 1) setPage(page - 1);
      else fetchStudents();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const filterControls = (
    <>
      <select aria-label="Filter by department" value={filters.department} onChange={(e) => setFilters((f) => ({ ...f, department: e.target.value, course: '' }))} className="input">
        <option value="">All departments</option>
        {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
      </select>
      <select aria-label="Filter by course" value={filters.course} onChange={(e) => setFilter('course', e.target.value)} className="input">
        <option value="">All courses</option>
        {courseOptions.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
      </select>
      <select aria-label="Filter by gender" value={filters.gender} onChange={(e) => setFilter('gender', e.target.value)} className="input">
        <option value="">All genders</option>
        <option>Male</option><option>Female</option><option>Other</option>
      </select>
      <select aria-label="Filter by status" value={filters.status} onChange={(e) => setFilter('status', e.target.value)} className="input">
        <option value="">All statuses</option>
        <option>Active</option><option>Inactive</option>
      </select>
    </>
  );

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle={`${result.total} student${result.total === 1 ? '' : 's'} found`}
        actions={<Link to="/students/new" className="btn-primary"><Plus className="h-4 w-4" /> Add Student</Link>}
      />

      <div className="card">
        {/* Search + filters toolbar */}
        <div className="space-y-3 border-b border-slate-100 p-4 sm:p-5">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10 pr-9" placeholder="Search by name, email, phone or ID…" aria-label="Search students" />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Clear search">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button onClick={() => setShowFilters((s) => !s)} className="btn-secondary relative lg:hidden" aria-label="Toggle filters">
              <SlidersHorizontal className="h-4 w-4" />
              {activeFilterCount > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-semibold text-white">{activeFilterCount}</span>}
            </button>
            <select aria-label="Sort students" value={sort} onChange={(e) => setSort(e.target.value)} className="input hidden w-44 sm:block">
              <option value="-createdAt">Newest first</option>
              <option value="createdAt">Oldest first</option>
              <option value="fullName">Name A–Z</option>
              <option value="-fullName">Name Z–A</option>
              <option value="studentId">Student ID</option>
            </select>
          </div>

          {/* Desktop: always visible. Mobile: toggled */}
          <div className={`${showFilters ? 'grid' : 'hidden'} grid-cols-1 gap-2 sm:grid-cols-2 lg:grid lg:grid-cols-4`}>{filterControls}</div>

          {(activeFilterCount > 0 || search) && (
            <button onClick={clearAll} className="text-sm font-medium text-indigo-600 hover:text-indigo-700">Clear all filters</button>
          )}
        </div>

        {/* Content */}
        {loading && result.students.length === 0 ? (
          <div className="space-y-3 p-5">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : result.students.length === 0 ? (
          <EmptyState
            icon={Users}
            title={search || activeFilterCount ? 'No matching students' : 'No students yet'}
            message={search || activeFilterCount ? 'Try changing your search or filters.' : 'Add your first student to get started.'}
            action={search || activeFilterCount
              ? <button onClick={clearAll} className="btn-secondary">Clear filters</button>
              : <Link to="/students/new" className="btn-primary"><Plus className="h-4 w-4" /> Add Student</Link>}
          />
        ) : (
          <div className={loading ? 'pointer-events-none opacity-60 transition' : 'transition'}>
            {/* Desktop table */}
            <div className="scroll-thin hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Student</th>
                    <th className="px-5 py-3 font-medium">Student ID</th>
                    <th className="px-5 py-3 font-medium">Course</th>
                    <th className="hidden px-5 py-3 font-medium xl:table-cell">Phone</th>
                    <th className="px-5 py-3 font-medium">Gender</th>
                    <th className="hidden px-5 py-3 font-medium lg:table-cell">Admission</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.students.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={s.fullName} src={s.profileImage} size="h-9 w-9 text-xs" />
                          <div className="min-w-0">
                            <Link to={`/students/${s._id}`} className="block truncate font-medium text-slate-800 hover:text-indigo-600">{s.fullName}</Link>
                            <p className="truncate text-xs text-slate-500">{s.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-600">{s.studentId}</td>
                      <td className="px-5 py-3"><span className="badge bg-indigo-50 text-indigo-700">{s.course?.code || '—'}</span></td>
                      <td className="hidden whitespace-nowrap px-5 py-3 text-slate-600 xl:table-cell">{s.phone}</td>
                      <td className="px-5 py-3 text-slate-600">{s.gender}</td>
                      <td className="hidden whitespace-nowrap px-5 py-3 text-slate-600 lg:table-cell">{formatDate(s.admissionDate)}</td>
                      <td className="px-5 py-3"><StatusBadge status={s.status} /></td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => navigate(`/students/${s._id}`)} className="btn-ghost p-2" title="View" aria-label={`View ${s.fullName}`}><Eye className="h-4 w-4" /></button>
                          <button onClick={() => navigate(`/students/${s._id}/edit`)} className="btn-ghost p-2" title="Edit" aria-label={`Edit ${s.fullName}`}><Pencil className="h-4 w-4" /></button>
                          <button onClick={() => setToDelete(s)} className="btn-ghost p-2 hover:bg-rose-50 hover:text-rose-600" title="Delete" aria-label={`Delete ${s.fullName}`}><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {result.students.map((s) => (
                <li key={s._id} className="p-4">
                  <div className="flex items-start gap-3">
                    <Link to={`/students/${s._id}`}><Avatar name={s.fullName} src={s.profileImage} size="h-11 w-11 text-sm" /></Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link to={`/students/${s._id}`} className="min-w-0">
                          <p className="truncate font-medium text-slate-800">{s.fullName}</p>
                          <p className="font-mono text-xs text-slate-500">{s.studentId}</p>
                        </Link>
                        <StatusBadge status={s.status} />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span className="badge bg-indigo-50 text-indigo-700">{s.course?.code}</span>
                        <span>{s.gender}</span>
                        <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{s.phone}</span>
                      </div>
                      <p className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500"><Mail className="h-3 w-3 shrink-0" />{s.email}</p>
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        <Link to={`/students/${s._id}`} className="btn-secondary py-2 text-xs"><Eye className="h-3.5 w-3.5" /> View</Link>
                        <Link to={`/students/${s._id}/edit`} className="btn-secondary py-2 text-xs"><Pencil className="h-3.5 w-3.5" /> Edit</Link>
                        <button onClick={() => setToDelete(s)} className="btn-secondary py-2 text-xs text-rose-600"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <Pagination page={result.page || page} pages={result.pages} total={result.total} limit={LIMIT} onChange={setPage} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete student"
        message={<>Are you sure you want to delete <strong className="text-slate-800">{toDelete?.fullName}</strong> ({toDelete?.studentId})? This action cannot be undone.</>}
      />
    </div>
  );
}
