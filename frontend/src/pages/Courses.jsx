// pages/Courses.jsx - list, add, edit and delete courses
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, BookOpen, Search, Clock, Users, Building2, X } from 'lucide-react';
import { createCourse, deleteCourse, getCourses, updateCourse } from '../services/courseService';
import { getDepartments } from '../services/departmentService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import FormField from '../components/FormField';
import { Skeleton, Spinner } from '../components/Loader';
import useDocumentTitle from '../hooks/useDocumentTitle';

const blank = { name: '', code: '', duration: '', department: '', description: '' };
const durations = ['6 Months', '1 Year', '2 Years', '3 Years', '4 Years', '5 Years'];

export default function Courses() {
  useDocumentTitle('Courses');
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // course being edited, or null for "add"
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([getCourses(), getDepartments()])
      .then(([c, d]) => { setCourses(c); setDepartments(d); })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Open the "Add" modal when coming from a quick action (?new=1)
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openAdd();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  function openAdd() { setEditing(null); setForm(blank); setErrors({}); setModalOpen(true); }
  const openEdit = (c) => {
    setEditing(c);
    setForm({ name: c.name, code: c.code, duration: c.duration, department: c.department?._id || '', description: c.description || '' });
    setErrors({});
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === 'code' ? value.toUpperCase() : value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Course name is required';
    if (!/^[A-Z0-9-]{2,15}$/.test(form.code.trim())) e.code = '2–15 letters, numbers or dashes (e.g. BCA)';
    if (!form.duration.trim()) e.duration = 'Duration is required';
    if (!form.department) e.department = 'Select a department';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (editing) {
        const { course } = await updateCourse(editing._id, form);
        setCourses((list) => list.map((c) => (c._id === course._id ? course : c)));
        toast.success('Course updated');
      } else {
        const { course } = await createCourse(form);
        setCourses((list) => [...list, course].sort((a, b) => a.name.localeCompare(b.name)));
        toast.success('Course added');
      }
      setModalOpen(false);
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteCourse(toDelete._id);
      setCourses((list) => list.filter((c) => c._id !== toDelete._id));
      toast.success('Course deleted');
      setToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  // Search and department filter happen in the browser (course lists are small)
  const q = search.trim().toLowerCase();
  const visible = courses.filter(
    (c) => (!deptFilter || c.department?._id === deptFilter) && (!q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))
  );

  return (
    <div>
      <PageHeader
        title="Courses"
        subtitle={`${courses.length} course${courses.length === 1 ? '' : 's'} offered`}
        actions={<button onClick={openAdd} className="btn-primary"><Plus className="h-4 w-4" /> Add Course</button>}
      />

      {courses.length > 0 && (
        <div className="mb-4 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search courses by name or code…" aria-label="Search courses" />
            {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-label="Clear search"><X className="h-4 w-4" /></button>}
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="input sm:w-60" aria-label="Filter by department">
            <option value="">All departments</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}</div>
      ) : courses.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={BookOpen}
            title="No courses yet"
            message={departments.length ? 'Create your first course to start enrolling students.' : 'Create a department first, then add courses to it.'}
            action={departments.length
              ? <button onClick={openAdd} className="btn-primary"><Plus className="h-4 w-4" /> Add Course</button>
              : <Link to="/departments?new=1" className="btn-primary"><Plus className="h-4 w-4" /> Add Department</Link>}
          />
        </div>
      ) : visible.length === 0 ? (
        <div className="card"><EmptyState icon={Search} title="No matching courses" message="Try a different search or department." /></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((c) => (
            <div key={c._id} className="card flex flex-col p-5 transition hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><BookOpen className="h-5 w-5" /></div>
                <span className="badge bg-slate-100 font-mono text-slate-700">{c.code}</span>
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">{c.name}</h3>
              <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">{c.description || 'No description'}</p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
                <span className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />{c.department?.name || '—'}</span>
                <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{c.duration}</span>
                <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{c.studentCount} students</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                <button onClick={() => openEdit(c)} className="btn-secondary py-2"><Pencil className="h-4 w-4" /> Edit</button>
                <button onClick={() => setToDelete(c)} className="btn-secondary py-2 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Edit Course' : 'Add New Course'}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</button>
            <button type="submit" form="course-form" className="btn-primary" disabled={saving}>
              {saving && <Spinner className="h-4 w-4" />} {editing ? 'Save Changes' : 'Add Course'}
            </button>
          </>
        }
      >
        {departments.length === 0 ? (
          <p className="text-sm text-slate-600">You need a department first. <Link to="/departments?new=1" className="font-medium text-indigo-600">Create one →</Link></p>
        ) : (
          <form id="course-form" onSubmit={handleSave} noValidate className="grid gap-4 sm:grid-cols-2">
            <FormField label="Course name" required error={errors.name} htmlFor="c-name" className="sm:col-span-2">
              <input id="c-name" name="name" value={form.name} onChange={handleChange} className={`input ${errors.name ? 'input-error' : ''}`} placeholder="e.g. Bachelor of Computer Applications" autoFocus />
            </FormField>
            <FormField label="Course code" required error={errors.code} htmlFor="c-code">
              <input id="c-code" name="code" value={form.code} onChange={handleChange} className={`input font-mono ${errors.code ? 'input-error' : ''}`} placeholder="BCA" />
            </FormField>
            <FormField label="Duration" required error={errors.duration} htmlFor="c-duration">
              <input id="c-duration" name="duration" list="durations" value={form.duration} onChange={handleChange} className={`input ${errors.duration ? 'input-error' : ''}`} placeholder="3 Years" />
              <datalist id="durations">{durations.map((d) => <option key={d} value={d} />)}</datalist>
            </FormField>
            <FormField label="Department" required error={errors.department} htmlFor="c-dept" className="sm:col-span-2">
              <select id="c-dept" name="department" value={form.department} onChange={handleChange} className={`input ${errors.department ? 'input-error' : ''}`}>
                <option value="">Select department</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name} ({d.code})</option>)}
              </select>
              {editing && editing.studentCount > 0 && form.department !== editing.department?._id && (
                <p className="mt-1 text-xs text-amber-600">{editing.studentCount} enrolled student(s) will move to the new department.</p>
              )}
            </FormField>
            <FormField label="Description" error={errors.description} htmlFor="c-desc" className="sm:col-span-2">
              <textarea id="c-desc" name="description" rows={3} value={form.description} onChange={handleChange} className="input resize-none" placeholder="Short description (optional)" />
            </FormField>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete course"
        message={toDelete?.studentCount > 0
          ? <><strong className="text-slate-800">{toDelete?.name}</strong> has {toDelete?.studentCount} enrolled student(s). Move or delete those students first — the server will block this delete.</>
          : <>Are you sure you want to delete <strong className="text-slate-800">{toDelete?.name}</strong>? This action cannot be undone.</>}
      />
    </div>
  );
}
