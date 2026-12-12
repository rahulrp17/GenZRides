import React from 'react';
import { createPortal } from 'react-dom';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

/**
 * Shared dialog.
 *
 * Default is the editorial paper/ink treatment, which is what every screen
 * uses now. `variant="dark"` is kept as an escape hatch for anything that sits
 * over a photo or dark scrim.
 */
const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-lg', variant = 'editorial' }) => {
  const ed = variant === 'editorial';

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`absolute inset-0 cursor-pointer ${ed ? 'bg-ed-ink/40 backdrop-blur-sm' : 'bg-black/50 backdrop-blur-sm'}`}
            onClick={onClose}
          />
          <Motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className={`relative w-full shadow-2xl max-h-[90dvh] overflow-y-auto overscroll-contain ${
              ed
                ? 'ed-scope ed-dialog bg-white border border-ed-rule rounded-[8px] font-editorial-body text-ed-ink'
                : 'bg-gray-900 border border-white/10 rounded-2xl'
            } ${maxWidth}`}
          >
            <div
              className={`sticky top-0 z-10 flex items-center justify-between gap-3 p-4 sm:p-6 border-b ${
                ed ? 'border-ed-rule bg-white' : 'border-white/10'
              }`}
            >
              <h3
                className={
                  ed
                    ? 'min-w-0 font-editorial text-lg font-bold tracking-[-0.01em] text-ed-ink'
                    : 'min-w-0 text-lg font-semibold text-white'
                }
              >
                {title}
              </h3>
              <button
                onClick={onClose}
                aria-label="Close"
                className={`shrink-0 rounded-full p-2 min-w-[36px] min-h-[36px] grid place-items-center transition-colors ${
                  ed ? 'text-ed-ink-soft hover:bg-ed-parchment' : 'hover:bg-white/10'
                }`}
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4 min-w-0 sm:p-6">{children}</div>
          </Motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default Modal;
