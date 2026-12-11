// pages/AddStudent.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import StudentForm from '../components/StudentForm';
import PageHeader from '../components/PageHeader';
import { createStudent } from '../services/studentService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function AddStudent() {
  useDocumentTitle('Add Student');
  const navigate = useNavigate();
  const [serverErrors, setServerErrors] = useState({});

  const handleSubmit = async (data) => {
    try {
      const res = await createStudent(data);
      toast.success(`Student added with ID ${res.student.studentId}`);
      navigate(`/students/${res.student._id}`);
    } catch (err) {
      setServerErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/students" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to students
      </Link>
      <PageHeader title="Add New Student" subtitle="The Student ID is generated automatically." />
      <StudentForm onSubmit={handleSubmit} submitLabel="Add Student" serverErrors={serverErrors} />
    </div>
  );
}
