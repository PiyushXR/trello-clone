import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * Slide-over panel anchored to the right edge of the viewport.
 * Used primarily for the Task Details experience when opened from
 * a board (as opposed to the standalone /tasks/:id page).
 */
const Drawer = ({ isOpen, onClose, title, children, width = 'max-w-xl' }) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-ink-900/40 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
        role="presentation"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative h-full w-full ${width} bg-paper-50 shadow-pop animate-slide-in-right flex flex-col`}
      >
        <div className="flex items-center justify-between border-b border-paper-300 px-5 py-4 shrink-0">
          <div className="min-w-0">{title}</div>
          <button
            type="button"
            onClick={onClose}
            className="btn-icon shrink-0"
            aria-label="Close panel"
          >
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>,
    document.body
  );
};

export default Drawer;
