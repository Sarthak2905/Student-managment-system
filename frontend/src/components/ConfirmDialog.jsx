// components/ConfirmDialog.jsx - "Are you sure?" dialog before deleting
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import { Spinner } from './Loader';

export default function ConfirmDialog({
  open, onClose, onConfirm, loading,
  title = 'Are you sure?', message, confirmText = 'Delete',
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      size="max-w-md"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm} disabled={loading}>
            {loading && <Spinner className="h-4 w-4" />} {confirmText}
          </button>
        </>
      }
    >
      <div className="flex gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="pt-2 text-sm leading-relaxed text-slate-600">{message}</p>
      </div>
    </Modal>
  );
}
