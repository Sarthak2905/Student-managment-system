// pages/StudentDetails.jsx
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft, Pencil, Trash2, Mail, Phone, MapPin, Calendar, Cake, BookOpen, Building2, Hash, UserX, Clock, User,
} from 'lucide-react';
import { deleteStudent, getStudent } from '../services/studentService';
import { getErrorMessage } from '../services/api';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/Loader';
import { calcAge, formatDate } from '../utils/format';
import useDocumentTitle from '../hooks/useDocumentTitle';

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-3 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500"><Icon className="h-4 w-4" /></div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="break-words text-sm font-medium text-slate-800">{value || '—'}</p>
      </div>
    </div>
  );
}

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  useDocumentTitle(student?.fullName || 'Student');

  useEffect(() => {
    setLoading(true);
    getStudent(id)
      .then(setStudent)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteStudent(id);
      toast.success('Student deleted');
      navigate('/students');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader text="Loading student…" />;
  if (error) {
    return (
      <div className="card">
        <EmptyState icon={UserX} title="Student not found" message={error} action={<Link to="/students" className="btn-primary">Back to students</Link>} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/students" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to students
      </Link>

      {/* Header card */}
      <div className="card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-indigo-500 via-indigo-600 to-blue-600 sm:h-28" />
        <div className="px-5 pb-5">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="rounded-full bg-white p-1 shadow-sm w-fit">
                <Avatar name={student.fullName} src={student.profileImage} size="h-24 w-24 text-2xl" />
              </div>
              <div className="sm:pb-1">
                <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">{student.fullName}</h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                  <span className="font-mono">{student.studentId}</span>
                  <StatusBadge status={student.status} />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <Link to={`/students/${id}/edit`} className="btn-primary"><Pencil className="h-4 w-4" /> Edit</Link>
              <button onClick={() => setConfirmOpen(true)} className="btn-secondary text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /> Delete</button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card px-5 py-3">
          <h2 className="pb-1 pt-2 text-sm font-semibold text-slate-900">Personal information</h2>
          <div className="divide-y divide-slate-100">
            <InfoRow icon={Mail} label="Email" value={<a href={`mailto:${student.email}`} className="hover:text-indigo-600">{student.email}</a>} />
            <InfoRow icon={Phone} label="Phone" value={<a href={`tel:${student.phone}`} className="hover:text-indigo-600">{student.phone}</a>} />
            <InfoRow icon={User} label="Gender" value={student.gender} />
            <InfoRow icon={Cake} label="Date of birth" value={`${formatDate(student.dateOfBirth)} (${calcAge(student.dateOfBirth)} yrs)`} />
            <InfoRow icon={MapPin} label="Address" value={student.address} />
          </div>
        </div>

        <div className="card px-5 py-3">
          <h2 className="pb-1 pt-2 text-sm font-semibold text-slate-900">Academic information</h2>
          <div className="divide-y divide-slate-100">
            <InfoRow icon={Hash} label="Student ID" value={student.studentId} />
            <InfoRow icon={BookOpen} label="Course" value={student.course ? `${student.course.name} (${student.course.code})` : '—'} />
            <InfoRow icon={Clock} label="Course duration" value={student.course?.duration} />
            <InfoRow icon={Building2} label="Department" value={student.department ? `${student.department.name} (${student.department.code})` : '—'} />
            <InfoRow icon={Calendar} label="Admission date" value={formatDate(student.admissionDate)} />
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-slate-400">
        Record created {formatDate(student.createdAt)} · Last updated {formatDate(student.updatedAt)}
      </p>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete student"
        message={<>Are you sure you want to delete <strong className="text-slate-800">{student.fullName}</strong>? This action cannot be undone.</>}
      />
    </div>
  );
}
