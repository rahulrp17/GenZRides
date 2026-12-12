import React, { useEffect, useState } from 'react';
import Modal from './Modal';

const DEFAULT_REASONS = [
  'Change of plans',
  'Driver is delayed',
  'Booked by mistake',
  'Found another ride',
  'Emergency',
];

const CancelReasonDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Cancel Booking',
  message = 'Please tell us why you are cancelling. This action cannot be undone.',
  confirmText = 'Cancel Booking',
  reasons = DEFAULT_REASONS,
  isPending = false,
}) => {
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setCustomReason('');
    }
  }, [isOpen]);

  const finalReason = (reason === '__custom__' ? customReason : reason).trim();

  const handleConfirm = () => {
    if (!finalReason || isPending) return;
    onConfirm(finalReason);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="mb-4 font-editorial-body text-sm leading-[1.7] text-ed-ink-soft">{message}</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {reasons.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setReason(r)}
            className={`rounded-full border px-3 py-1.5 font-editorial-body text-xs font-semibold transition-colors ${
              reason === r
                ? 'border-red-300 bg-red-50 text-red-700'
                : 'border-ed-rule bg-white text-ed-ink-soft hover:bg-ed-parchment'
            }`}
          >
            {r}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setReason('__custom__')}
          className={`rounded-full border px-3 py-1.5 font-editorial-body text-xs font-semibold transition-colors ${
            reason === '__custom__'
              ? 'border-red-300 bg-red-50 text-red-700'
              : 'border-ed-rule bg-white text-ed-ink-soft hover:bg-ed-parchment'
          }`}
        >
          Other
        </button>
      </div>

      {reason === '__custom__' && (
        <textarea
          value={customReason}
          onChange={(e) => setCustomReason(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Type your reason..."
          className="mb-4 w-full resize-none rounded-[6px] border border-ed-rule bg-white px-4 py-2.5 font-editorial-body text-sm text-ed-ink outline-none placeholder:text-ed-ink-soft/50 focus:border-red-400 focus:ring-2 focus:ring-red-500/15"
        />
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="rounded-[6px] border border-ed-rule bg-white px-4 py-2 text-sm font-semibold text-ed-ink transition-colors hover:bg-ed-parchment disabled:opacity-50"
        >
          Keep Ride
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!finalReason || isPending}
          className="rounded-[6px] bg-red-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:opacity-50"
        >
          {isPending ? 'Cancelling...' : confirmText}
        </button>
      </div>
    </Modal>
  );
};

export default CancelReasonDialog;
