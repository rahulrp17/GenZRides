import React from 'react';
import { createPortal } from 'react-dom';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', variant = 'danger' }) => {
  if (!isOpen) return null;

  const btnColors = {
    danger: 'bg-red-700 text-white hover:bg-red-800',
    warning: 'bg-amber-600 text-white hover:bg-amber-700',
    success: 'bg-emerald-700 text-white hover:bg-emerald-800',
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 cursor-pointer bg-ed-ink/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-[8px] border border-ed-rule bg-white p-6 font-editorial-body text-ed-ink shadow-[0_24px_70px_rgba(26,26,26,0.22)]">
        <h3 className="mb-2 font-editorial text-lg font-bold text-ed-ink">{title}</h3>
        <p className="mb-6 text-sm leading-[1.7] text-ed-ink-soft">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-[6px] border border-ed-rule bg-white px-4 py-2 text-sm font-semibold text-ed-ink transition-colors hover:bg-ed-parchment"
          >
            Cancel
          </button>
          <button
            onClick={() => { onConfirm(); onClose(); }}
            className={`rounded-[6px] px-4 py-2 text-sm font-semibold transition-colors ${btnColors[variant] || btnColors.danger}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmDialog;
