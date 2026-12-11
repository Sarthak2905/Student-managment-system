// pages/Login.jsx - admin login + optional registration
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { GraduationCap, Mail, Lock, User, Eye, EyeOff, Users, BookOpen, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { Spinner } from '../components/Loader';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Login() {
  const { login, register, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  useDocumentTitle(mode === 'login' ? 'Login' : 'Register');

  if (!authLoading && isAuthenticated) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Client-side validation before calling the API
  const validate = () => {
    const err = {};
    if (mode === 'register' && form.name.trim().length < 2) err.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = 'Enter a valid email address';
    if (form.password.length < (mode === 'register' ? 6 : 1)) err.password = mode === 'register' ? 'Password must be at least 6 characters' : 'Password is required';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const data = await login(form.email, form.password);
        toast.success(`Welcome back, ${data.admin.name.split(' ')[0]}!`);
      } else {
        await register(form.name, form.email, form.password);
        toast.success('Account created successfully');
      }
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setErrors({});
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left: brand panel (desktop only) */}
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur"><GraduationCap className="h-6 w-6" /></div>
          <span className="text-lg font-semibold">EduManage</span>
        </div>
        <div className="relative max-w-md">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight">Manage your college's students in one place.</h2>
          <p className="mt-4 text-indigo-100">Records, courses and departments — organised, searchable and always up to date.</p>
          <div className="mt-10 space-y-4">
            {[
              [Users, 'Complete student records with search & filters'],
              [BookOpen, 'Courses and departments linked together'],
              [BarChart3, 'Live dashboard with charts and statistics'],
            ].map(([Icon, text]) => (
              <div key={text} className="flex items-center gap-3 text-sm text-indigo-50">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10"><Icon className="h-4 w-4" /></div>
                {text}
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-indigo-200">© {new Date().getFullYear()} EduManage · College Project</p>
      </div>

      {/* Right: form */}
      <div className="flex w-full flex-col justify-center px-5 py-10 sm:px-12 lg:w-1/2">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white"><GraduationCap className="h-5 w-5" /></div>
            <span className="text-lg font-semibold text-slate-900">EduManage</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {mode === 'login' ? 'Sign in to your account' : 'Create admin account'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {mode === 'login' ? 'Enter your credentials to access the dashboard.' : 'Register a new administrator.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            {mode === 'register' && (
              <div>
                <label className="label" htmlFor="name">Full name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input id="name" name="name" value={form.name} onChange={handleChange} className={`input pl-10 ${errors.name ? 'input-error' : ''}`} placeholder="Your name" autoComplete="name" />
                </div>
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>
            )}
            <div>
              <label className="label" htmlFor="email">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input id="email" name="email" type="email" value={form.email} onChange={handleChange} className={`input pl-10 ${errors.email ? 'input-error' : ''}`} placeholder="admin@college.edu" autoComplete="email" />
              </div>
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input id="password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} className={`input px-10 ${errors.password ? 'input-error' : ''}`} placeholder="••••••••" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="field-error">{errors.password}</p>}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting && <Spinner className="h-4 w-4" />}
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button onClick={switchMode} className="font-medium text-indigo-600 hover:text-indigo-700">
              {mode === 'login' ? 'Register' : 'Sign in'}
            </button>
          </p>

          {mode === 'login' && (
            <div className="mt-8 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-center text-xs text-slate-500">
              Demo (after running <code className="font-mono">npm run seed</code>): <span className="font-medium text-slate-700">admin@college.edu</span> / <span className="font-medium text-slate-700">admin123</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
