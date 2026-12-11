// utils/format.js - small formatting helpers
export const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

// For <input type="date"> which needs YYYY-MM-DD
export const toInputDate = (date) => (date ? new Date(date).toISOString().slice(0, 10) : '');

export const getInitials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join('') || '?';

export const calcAge = (dob) => {
  if (!dob) return '—';
  const d = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) age--;
  return age;
};
