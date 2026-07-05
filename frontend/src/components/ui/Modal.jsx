import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const SIZES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
  '2xl': 'max-w-4xl',
};

/**
 * Generic modal dialog rendered via a portal. Handles escape-to-close,
 * backdrop-click-to-close, and locks body scroll while open.
 */
const Modal = ({ isOpen, onClose, title, children, size = 'md', footer = null }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    dialogRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-900/50 backdrop-blur-[2px] animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        tabIndex={-1}
        className={`w-full ${SIZES[size]} max-h-[90vh] flex flex-col rounded-2xl bg-paper-50 shadow-pop animate-scale-in outline-none`}
      >
        {title && (
          <div className="flex items-center justify-between border-b border-paper-300 px-5 py-4 shrink-0">
            <h2 id="modal-title" className="font-display text-lg font-semibold text-ink-800">
              {title}
            </h2>
            <button type="button" onClick={onClose} className="btn-icon" aria-label="Close dialog">
              <X size={18} />
            </button>
          </div>
        )}
        <div className="overflow-y-auto px-5 py-4 flex-1">{children}</div>
        {footer && <div className="border-t border-paper-300 px-5 py-3 shrink-0">{footer}</div>}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
