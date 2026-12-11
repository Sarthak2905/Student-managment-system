// pages/Departments.jsx - list, add, edit and delete departments
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Building2, Search, BookOpen, Users, X } from 'lucide-react';
import { createDepartment, deleteDepartment, getDepartments, updateDepartment } from '../services/departmentService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import FormField from '../components/FormField';
import { Skeleton, Spinner } from '../components/Loader';
import useDocumentTitle from '../hooks/useDocumentTitle';

const blank = { name: '', code: '', description: '' };

export default function Departments() {
  useDocumentTitle('Departments');
  const [searchParams, setSearchParams] = useSearchParams();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getDepartments()
      .then(setDepartments)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openAdd();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  function openAdd() { setEditing(null); setForm(blank); setErrors({}); setModalOpen(true); }
  const openEdit = (d) => {
    setEditing(d);
    setForm({ name: d.name, code: d.code, description: d.description || '' });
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
    if (!form.name.trim()) e.name = 'Department name is required';
    if (!/^[A-Z0-9-]{2,10}$/.test(form.code.trim())) e.code = '2–10 letters, numbers or dashes (e.g. CS)';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      if (editing) {
        const { department } = await updateDepartment(editing._id, form);
        setDepartments((list) => list.map((d) => (d._id === department._id ? department : d)));
        toast.success('Department updated');
      } else {
        const { department } = await createDepartment(form);
        setDepartments((list) => [...list, department].sort((a, b) => a.name.localeCompare(b.name)));
        toast.success('Department added');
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
      await deleteDepartment(toDelete._id);
      setDepartments((list) => list.filter((d) => d._id !== toDelete._id));
      toast.success('Department deleted');
      setToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const q = search.trim().toLowerCase();
  const visible = departments.filter((d) => !q || d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q));
  const inUse = (d) => d && (d.courseCount > 0 || d.studentCount > 0);

  return (
    <div>
      <PageHeader
        title="Departments"
        subtitle={`${departments.length} academic department${departments.length === 1 ? '' : 's'}`}
        actions={<button onClick={openAdd} className="btn-primary"><Plus className="h-4 w-4" /> Add Department</button>}
      />

      {departments.length > 0 && (
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" placeholder="Search departments…" aria-label="Search departments" />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-label="Clear search"><X className="h-4 w-4" /></button>}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}</div>
      ) : departments.length === 0 ? (
        <div className="card">
          <EmptyState icon={Building2} title="No departments yet" message="Departments group your courses and students. Create the first one." action={<button onClick={openAdd} className="btn-primary"><Plus className="h-4 w-4" /> Add Department</button>} />
        </div>
      ) : visible.length === 0 ? (
        <div className="card"><EmptyState icon={Search} title="No matching departments" message="Try a different search term." /></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((d) => (
            <div key={d._id} className="card flex flex-col p-5 transition hover:shadow-md">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><Building2 className="h-5 w-5" /></div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-900">{d.name}</h3>
                  <span className="font-mono text-xs text-slate-500">{d.code}</span>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 flex-1 text-sm text-slate-500">{d.description || 'No description'}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-slate-50 px-3 py-2">
                  <p className="flex items-center gap-1.5 text-xs text-slate-500"><BookOpen className="h-3.5 w-3.5" /> Courses</p>
                  <p className="text-lg font-semibold text-slate-800">{d.courseCount}</p>
                </div>
                <div className="rounded-xl bg-slate-50 px-3 py-2">
                  <p className="flex items-center gap-1.5 text-xs text-slate-500"><Users className="h-3.5 w-3.5" /> Students</p>
                  <p className="text-lg font-semibold text-slate-800">{d.studentCount}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                <button onClick={() => openEdit(d)} className="btn-secondary py-2"><Pencil className="h-4 w-4" /> Edit</button>
                <button onClick={() => setToDelete(d)} className="btn-secondary py-2 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Edit Department' : 'Add New Department'}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</button>
            <button type="submit" form="dept-form" className="btn-primary" disabled={saving}>
              {saving && <Spinner className="h-4 w-4" />} {editing ? 'Save Changes' : 'Add Department'}
            </button>
          </>
        }
      >
        <form id="dept-form" onSubmit={handleSave} noValidate className="grid gap-4 sm:grid-cols-3">
          <FormField label="Department name" required error={errors.name} htmlFor="d-name" className="sm:col-span-2">
            <input id="d-name" name="name" value={form.name} onChange={handleChange} className={`input ${errors.name ? 'input-error' : ''}`} placeholder="e.g. Computer Science" autoFocus />
          </FormField>
          <FormField label="Code" required error={errors.code} htmlFor="d-code">
            <input id="d-code" name="code" value={form.code} onChange={handleChange} className={`input font-mono ${errors.code ? 'input-error' : ''}`} placeholder="CS" />
          </FormField>
          <FormField label="Description" htmlFor="d-desc" className="sm:col-span-3">
            <textarea id="d-desc" name="description" rows={3} value={form.description} onChange={handleChange} className="input resize-none" placeholder="Short description (optional)" />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete department"
        message={inUse(toDelete)
          ? <><strong className="text-slate-800">{toDelete?.name}</strong> still has {toDelete?.courseCount} course(s) and {toDelete?.studentCount} student(s). Remove them first — the server will block this delete.</>
          : <>Are you sure you want to delete <strong className="text-slate-800">{toDelete?.name}</strong>? This action cannot be undone.</>}
      />
    </div>
  );
}
