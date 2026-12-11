// pages/Profile.jsx - view/update admin profile and change password
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Save, KeyRound, Mail, CalendarDays, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { changePasswordApi, updateProfileApi } from '../services/authService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import PageHeader from '../components/PageHeader';
import Avatar from '../components/Avatar';
import FormField from '../components/FormField';
import { Spinner } from '../components/Loader';
import { formatDate } from '../utils/format';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Profile() {
  useDocumentTitle('Profile');
  const { admin, setAdmin, logout } = useAuth();

  const [profile, setProfile] = useState({ name: admin.name, email: admin.email });
  const [pErrors, setPErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [savingPw, setSavingPw] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    const err = {};
    if (profile.name.trim().length < 2) err.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(profile.email)) err.email = 'Enter a valid email';
    setPErrors(err);
    if (Object.keys(err).length) return;
    setSavingProfile(true);
    try {
      const data = await updateProfileApi(profile);
      setAdmin(data.admin);
      toast.success('Profile updated');
    } catch (error) {
      setPErrors(getFieldErrors(error));
      toast.error(getErrorMessage(error));
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const err = {};
    if (!pw.currentPassword) err.currentPassword = 'Enter your current password';
    if (pw.newPassword.length < 6) err.newPassword = 'At least 6 characters';
    if (pw.newPassword !== pw.confirmPassword) err.confirmPassword = 'Passwords do not match';
    setPwErrors(err);
    if (Object.keys(err).length) return;
    setSavingPw(true);
    try {
      await changePasswordApi({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      toast.success('Password changed');
      setPw({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      setPwErrors(getFieldErrors(error));
      toast.error(getErrorMessage(error));
    } finally {
      setSavingPw(false);
    }
  };

  const unchanged = profile.name === admin.name && profile.email === admin.email;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="My Profile" subtitle="Manage your account details and password." />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Summary */}
        <div className="card flex flex-col items-center p-6 text-center lg:self-start">
          <Avatar name={admin.name} size="h-20 w-20 text-2xl" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">{admin.name}</h2>
          <span className="badge mt-1 bg-indigo-50 text-indigo-700">Administrator</span>
          <div className="mt-5 w-full space-y-2 text-left text-sm">
            <p className="flex items-center gap-2 text-slate-600"><Mail className="h-4 w-4 shrink-0 text-slate-400" /><span className="truncate">{admin.email}</span></p>
            <p className="flex items-center gap-2 text-slate-600"><CalendarDays className="h-4 w-4 text-slate-400" /> Joined {formatDate(admin.createdAt)}</p>
          </div>
          <button onClick={logout} className="btn-secondary mt-6 w-full text-rose-600 hover:bg-rose-50"><LogOut className="h-4 w-4" /> Logout</button>
        </div>

        <div className="space-y-4 lg:col-span-2">
          {/* Account details */}
          <form onSubmit={saveProfile} noValidate className="card p-5">
            <h3 className="text-sm font-semibold text-slate-900">Account details</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <FormField label="Full name" error={pErrors.name} htmlFor="p-name">
                <input id="p-name" value={profile.name} onChange={(e) => { setProfile({ ...profile, name: e.target.value }); setPErrors({ ...pErrors, name: '' }); }} className={`input ${pErrors.name ? 'input-error' : ''}`} />
              </FormField>
              <FormField label="Email" error={pErrors.email} htmlFor="p-email">
                <input id="p-email" type="email" value={profile.email} onChange={(e) => { setProfile({ ...profile, email: e.target.value }); setPErrors({ ...pErrors, email: '' }); }} className={`input ${pErrors.email ? 'input-error' : ''}`} />
              </FormField>
            </div>
            <div className="mt-5 flex justify-end">
              <button type="submit" className="btn-primary w-full sm:w-auto" disabled={savingProfile || unchanged}>
                {savingProfile ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />} Save changes
              </button>
            </div>
          </form>

          {/* Change password */}
          <form onSubmit={savePassword} noValidate className="card p-5">
            <h3 className="text-sm font-semibold text-slate-900">Change password</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <FormField label="Current password" error={pwErrors.currentPassword} htmlFor="pw-current" className="sm:col-span-2">
                <input id="pw-current" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className={`input ${pwErrors.currentPassword ? 'input-error' : ''}`} />
              </FormField>
              <FormField label="New password" error={pwErrors.newPassword} htmlFor="pw-new">
                <input id="pw-new" type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className={`input ${pwErrors.newPassword ? 'input-error' : ''}`} />
              </FormField>
              <FormField label="Confirm new password" error={pwErrors.confirmPassword} htmlFor="pw-confirm">
                <input id="pw-confirm" type="password" autoComplete="new-password" value={pw.confirmPassword} onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })} className={`input ${pwErrors.confirmPassword ? 'input-error' : ''}`} />
              </FormField>
            </div>
            <div className="mt-5 flex justify-end">
              <button type="submit" className="btn-primary w-full sm:w-auto" disabled={savingPw}>
                {savingPw ? <Spinner className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />} Update password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
