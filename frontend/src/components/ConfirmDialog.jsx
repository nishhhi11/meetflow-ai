import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title,
  message,
  note = '',
  submitting = false,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'blue',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open || submitting) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onCancel]);

  if (!open) return null;

  const confirmStyle =
    tone === 'rose'
      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-500/20'
      : tone === 'emerald'
        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20'
        : 'bg-gradient-to-r from-blue-600 to-sky-500 hover:brightness-105 text-white shadow-blue-500/20';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="glass-card w-full max-w-md rounded-3xl border border-blue-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <h3 id="confirm-dialog-title" className="text-base font-extrabold text-slate-900">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            aria-label="Close dialog"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-blue-50 hover:text-slate-600 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">{message}</p>

        {note && (
          <p className="mt-3 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2 text-[11px] font-semibold text-blue-700">
            {note}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className={`rounded-2xl px-4 py-2 text-xs font-bold shadow-md transition disabled:cursor-not-allowed disabled:opacity-60 ${confirmStyle}`}
          >
            {submitting ? 'Submitting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
