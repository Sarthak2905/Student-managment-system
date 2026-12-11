// pages/EditStudent.jsx
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, UserX } from 'lucide-react';
import StudentForm from '../components/StudentForm';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { PageLoader } from '../components/Loader';
import { getStudent, updateStudent } from '../services/studentService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function EditStudent() {
  useDocumentTitle('Edit Student');
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    getStudent(id)
      .then(setStudent)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (data) => {
    try {
      await updateStudent(id, data);
      toast.success('Student updated successfully');
      navigate(`/students/${id}`);
    } catch (err) {
      setServerErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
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
    <div className="mx-auto max-w-3xl">
      <Link to={`/students/${id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to details
      </Link>
      <PageHeader title="Edit Student" subtitle={`${student.fullName} · ${student.studentId}`} />
      <StudentForm initialData={student} onSubmit={handleSubmit} submitLabel="Save Changes" serverErrors={serverErrors} />
    </div>
  );
}
