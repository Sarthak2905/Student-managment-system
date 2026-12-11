// components/StudentForm.jsx
// Shared form used by both "Add Student" and "Edit Student" pages.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Camera, Trash2, Save, AlertCircle } from 'lucide-react';
import { getCourses } from '../services/courseService';
import { getDepartments } from '../services/departmentService';
import { getErrorMessage, imageUrl } from '../services/api';
import FormField from './FormField';
import { Spinner } from './Loader';
import { toInputDate } from '../utils/format';

const blank = {
  fullName: '', email: '', phone: '', gender: '', dateOfBirth: '', address: '',
  department: '', course: '', admissionDate: toInputDate(new Date()), status: 'Active',
};

// Client-side validation (the backend validates again)
const validate = (v) => {
  const e = {};
  if (v.fullName.trim().length < 2) e.fullName = 'Full name must be at least 2 characters';
  if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Enter a valid email address';
  if (!/^[6-9]\d{9}$/.test(v.phone)) e.phone = 'Enter a valid 10-digit mobile number';
  if (!v.gender) e.gender = 'Select a gender';
  if (!v.dateOfBirth) e.dateOfBirth = 'Date of birth is required';
  else if (new Date(v.dateOfBirth) >= new Date()) e.dateOfBirth = 'Date of birth must be in the past';
  if (!v.address.trim()) e.address = 'Address is required';
  if (!v.department) e.department = 'Select a department';
  if (!v.course) e.course = 'Select a course';
  if (!v.admissionDate) e.admissionDate = 'Admission date is required';
  return e;
};

export default function StudentForm({ initialData, onSubmit, submitLabel = 'Save Student', serverErrors = {} }) {
  const [values, setValues] = useState(() =>
    initialData
      ? {
          fullName: initialData.fullName, email: initialData.email, phone: initialData.phone,
          gender: initialData.gender, dateOfBirth: toInputDate(initialData.dateOfBirth), address: initialData.address,
          department: initialData.department?._id || '', course: initialData.course?._id || '',
          admissionDate: toInputDate(initialData.admissionDate), status: initialData.status,
        }
      : blank
  );
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

  // Image state
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(initialData?.profileImage ? imageUrl(initialData.profileImage) : '');
  const [removeImage, setRemoveImage] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    Promise.all([getCourses(), getDepartments()])
      .then(([c, d]) => { setCourses(c); setDepartments(d); })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setOptionsLoading(false));
  }, []);

  // Show errors that came back from the server (e.g. "email already exists")
  useEffect(() => { if (Object.keys(serverErrors).length) setErrors((e) => ({ ...e, ...serverErrors })); }, [serverErrors]);

  // Free the memory used by local image previews
  useEffect(() => () => { if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview); }, [preview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => {
      const next = { ...v, [name]: name === 'phone' ? value.replace(/\D/g, '').slice(0, 10) : value };
      // Changing department clears a course that doesn't belong to it
      if (name === 'department') {
        const c = courses.find((x) => x._id === v.course);
        if (c && c.department?._id !== value) next.course = '';
      }
      // Picking a course automatically selects its department
      if (name === 'course') {
        const c = courses.find((x) => x._id === value);
        if (c) next.department = c.department?._id || '';
      }
      return next;
    });
    setErrors((er) => ({ ...er, [name]: '', ...(name === 'course' && { department: '' }) }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return toast.error('Only JPG, PNG or WEBP images are allowed');
    if (file.size > 2 * 1024 * 1024) return toast.error('Image must be smaller than 2 MB');
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setRemoveImage(false);
  };

  const clearImage = () => {
    setImageFile(null);
    setPreview('');
    setRemoveImage(true);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate(values);
    setErrors(err);
    if (Object.keys(err).length) {
      toast.error('Please fix the highlighted fields');
      // Scroll to the first invalid field
      document.querySelector(`[name="${Object.keys(err)[0]}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const payload = { ...values };
      if (imageFile) payload.profileImage = imageFile;
      if (removeImage && !imageFile && initialData?.profileImage) payload.removeImage = 'true';
      await onSubmit(payload);
    } finally {
      setSubmitting(false);
    }
  };

  const courseOptions = values.department ? courses.filter((c) => c.department?._id === values.department) : courses;
  const cls = (name) => `input ${errors[name] ? 'input-error' : ''}`;
  const noSetup = !optionsLoading && (departments.length === 0 || courses.length === 0);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {noSetup && (
        <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            You need at least one <Link to="/departments?new=1" className="font-semibold underline">department</Link> and one{' '}
            <Link to="/courses?new=1" className="font-semibold underline">course</Link> before adding students.
          </p>
        </div>
      )}

      {/* Photo */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-slate-900">Profile photo <span className="font-normal text-slate-400">(optional)</span></h2>
        <div className="mt-4 flex items-center gap-4">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-4 ring-slate-50">
            {preview ? <img src={preview} alt="Preview" className="h-full w-full object-cover" /> : <Camera className="absolute inset-0 m-auto h-7 w-7 text-slate-400" />}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="btn-secondary cursor-pointer">
              <Camera className="h-4 w-4" /> {preview ? 'Change' : 'Upload'}
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImage} />
            </label>
            {preview && <button type="button" onClick={clearImage} className="btn-ghost text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /> Remove</button>}
            <p className="w-full text-xs text-slate-500">JPG, PNG or WEBP. Max 2 MB.</p>
          </div>
        </div>
      </div>

      {/* Personal information */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-slate-900">Personal information</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <FormField label="Full name" required error={errors.fullName} htmlFor="fullName" className="sm:col-span-2">
            <input id="fullName" name="fullName" value={values.fullName} onChange={handleChange} className={cls('fullName')} placeholder="e.g. Rohan Patil" />
          </FormField>
          <FormField label="Email" required error={errors.email} htmlFor="email">
            <input id="email" name="email" type="email" value={values.email} onChange={handleChange} className={cls('email')} placeholder="student@email.com" />
          </FormField>
          <FormField label="Phone number" required error={errors.phone} htmlFor="phone">
            <input id="phone" name="phone" type="tel" inputMode="numeric" value={values.phone} onChange={handleChange} className={cls('phone')} placeholder="10-digit mobile" />
          </FormField>
          <FormField label="Gender" required error={errors.gender}>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Gender">
              {['Male', 'Female', 'Other'].map((g) => (
                <label key={g} className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-2.5 text-sm font-medium transition ${values.gender === g ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : errors.gender ? 'border-rose-300 text-slate-600' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  <input type="radio" name="gender" value={g} checked={values.gender === g} onChange={handleChange} className="sr-only" />
                  {g}
                </label>
              ))}
            </div>
          </FormField>
          <FormField label="Date of birth" required error={errors.dateOfBirth} htmlFor="dateOfBirth">
            <input id="dateOfBirth" name="dateOfBirth" type="date" max={toInputDate(new Date())} value={values.dateOfBirth} onChange={handleChange} className={cls('dateOfBirth')} />
          </FormField>
          <FormField label="Address" required error={errors.address} htmlFor="address" className="sm:col-span-2">
            <textarea id="address" name="address" rows={3} value={values.address} onChange={handleChange} className={`${cls('address')} resize-none`} placeholder="House no, street, city, state" />
          </FormField>
        </div>
      </div>

      {/* Academic information */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-slate-900">Academic information</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <FormField label="Department" required error={errors.department} htmlFor="department">
            <select id="department" name="department" value={values.department} onChange={handleChange} className={cls('department')} disabled={optionsLoading}>
              <option value="">{optionsLoading ? 'Loading…' : 'Select department'}</option>
              {departments.map((d) => <option key={d._id} value={d._id}>{d.name} ({d.code})</option>)}
            </select>
          </FormField>
          <FormField label="Course" required error={errors.course} htmlFor="course">
            <select id="course" name="course" value={values.course} onChange={handleChange} className={cls('course')} disabled={optionsLoading}>
              <option value="">{optionsLoading ? 'Loading…' : 'Select course'}</option>
              {courseOptions.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
            </select>
          </FormField>
          <FormField label="Admission date" required error={errors.admissionDate} htmlFor="admissionDate">
            <input id="admissionDate" name="admissionDate" type="date" value={values.admissionDate} onChange={handleChange} className={cls('admissionDate')} />
          </FormField>
          <FormField label="Status" htmlFor="status">
            <select id="status" name="status" value={values.status} onChange={handleChange} className="input">
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </FormField>
        </div>
      </div>

      {/* Sticky action bar on mobile so Save is always reachable */}
      <div className="sticky bottom-20 z-10 -mx-4 flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:flex-row sm:justify-end sm:border-0 sm:bg-transparent sm:p-0">
        <Link to={initialData ? `/students/${initialData._id}` : '/students'} className="btn-secondary">Cancel</Link>
        <button type="submit" className="btn-primary" disabled={submitting || noSetup}>
          {submitting ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />} {submitLabel}
        </button>
      </div>
    </form>
  );
}
