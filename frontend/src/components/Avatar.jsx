// components/Avatar.jsx - profile image or coloured initials
import { imageUrl } from '../services/api';
import { getInitials } from '../utils/format';

const colors = ['bg-indigo-100 text-indigo-700', 'bg-sky-100 text-sky-700', 'bg-violet-100 text-violet-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700'];

export default function Avatar({ name = '', src, size = 'h-10 w-10 text-sm' }) {
  const color = colors[(name.charCodeAt(0) || 0) % colors.length];
  if (src) {
    return <img src={imageUrl(src)} alt={name} className={`${size} shrink-0 rounded-full object-cover ring-2 ring-white`} />;
  }
  return (
    <div className={`${size} ${color} flex shrink-0 items-center justify-center rounded-full font-semibold`}>
      {getInitials(name)}
    </div>
  );
}
