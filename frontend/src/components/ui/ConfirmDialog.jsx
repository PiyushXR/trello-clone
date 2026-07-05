import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

/**
 * Reusable confirmation dialog for destructive actions (delete board,
 * remove member, etc). Keeps the "are you sure?" pattern consistent
 * across the app instead of using window.confirm().
 */
const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Delete',
  isDangerous = true,
  isLoading = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="flex flex-col items-center text-center gap-3 py-2">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full ${
            isDangerous ? 'bg-coral-50 text-coral-500' : 'bg-amber-50 text-amber-600'
          }`}
        >
          <AlertTriangle size={22} />
        </div>
        <h3 className="font-display text-lg font-semibold text-ink-800">{title}</h3>
        {message && <p className="text-sm text-ink-400">{message}</p>}
        <div className="flex w-full gap-2 mt-3">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 ${isDangerous ? 'btn-danger' : 'btn-accent'}`}
          >
            {isLoading ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
