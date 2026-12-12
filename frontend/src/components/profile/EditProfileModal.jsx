import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, RotateCcw, X } from 'lucide-react';
import Modal from '../shared/Modal';

/**
 * Editorial edit-profile modal shared by Customer / Driver / Admin.
 *
 * Props:
 * - open, onClose, title
 * - fields: [{ name, label, type?, placeholder?, hint?, readOnly?,
 *              readOnlyNote?, options?, validation? }]
 * - defaultValues: pre-filled from EXISTING backend data
 * - onSubmit: async (values) => void — page calls the real backend API
 * - submitLabel, accent (accepted for compatibility; wine is the only accent)
 *
 * Handles: pre-fill + re-seed when data arrives, validation messages,
 * loading state, cancel, and reset-to-saved.
 */
const EditProfileModal = ({
  open,
  onClose,
  title = 'Update Profile',
  fields = [],
  defaultValues = {},
  onSubmit,
  isPending = false,
  submitLabel = 'Save Changes',
}) => {
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm({
    defaultValues,
  });

  // Re-seed whenever fresh backend data arrives (e.g. query resolves
  // after mount) — but never while the user has unsaved edits.
  useEffect(() => {
    if (open && !isDirty) reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, JSON.stringify(defaultValues)]);

  const handleReset = () => reset(defaultValues);

  const submit = async (values) => {
    // Coerce numeric fields so zod number() schemas pass.
    const coerced = { ...values };
    fields.forEach((f) => {
      if (f.type === 'number' && coerced[f.name] !== '' && coerced[f.name] != null) {
        const n = Number(coerced[f.name]);
        if (Number.isFinite(n)) coerced[f.name] = n;
      }
    });
    await onSubmit(coerced);
  };

  const inputClass =
    'w-full px-3 py-2.5 bg-ed-canvas border border-ed-rule text-ed-ink placeholder-ed-ink-soft/50 text-sm outline-none transition-colors focus:border-ed-wine focus:ring-1 focus:ring-ed-wine/20';

  return (
    <Modal isOpen={open} onClose={onClose} title={title} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        {fields.map((f) => (
          <div key={f.name}>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ed-ink-soft/70 mb-1.5">
              {f.label}
            </label>
            {f.readOnly ? (
              <>
                <div className="w-full px-3 py-2.5 border border-ed-rule bg-ed-parchment text-ed-ink-soft text-sm truncate">
                  {f.readOnlyValue ?? defaultValues[f.name] ?? '—'}
                </div>
                {f.readOnlyNote && (
                  <p className="text-[11px] text-ed-ink-soft/60 mt-1">{f.readOnlyNote}</p>
                )}
              </>
            ) : f.type === 'select' ? (
              <select {...register(f.name, f.validation)} className={`${inputClass} cursor-pointer appearance-none`}>
                {(f.options || []).map((o) => (
                  <option key={o.value} value={o.value} className="bg-ed-canvas text-ed-ink">
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={f.type || 'text'}
                placeholder={f.placeholder}
                {...register(f.name, f.validation)}
                className={inputClass}
              />
            )}
            {f.hint && !errors[f.name] && (
              <p className="text-[11px] text-ed-ink-soft/60 mt-1">{f.hint}</p>
            )}
            {errors[f.name] && <p className="text-red-600 text-xs mt-1">{errors[f.name].message}</p>}
          </div>
        ))}

        <div className="flex flex-col-reverse sm:flex-row gap-2 pt-2 border-t border-ed-rule mt-4 pt-4">
          <button
            type="button"
            onClick={handleReset}
            disabled={isPending || !isDirty}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[44px] border border-ed-rule text-ed-ink-soft text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-ed-parchment transition-colors disabled:opacity-40"
          >
            <RotateCcw size={14} /> Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[44px] border border-ed-rule text-ed-ink-soft text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-ed-parchment transition-colors disabled:opacity-40"
          >
            <X size={14} /> Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="flex-[2] inline-flex items-center justify-center gap-2 py-2.5 min-h-[44px] bg-ed-wine text-ed-canvas text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-ed-ink transition-colors disabled:opacity-50"
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            {isPending ? 'Saving…' : submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditProfileModal;
