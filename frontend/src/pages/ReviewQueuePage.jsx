import { useState } from 'react';
import { ClipboardCheck, AlertTriangle, Check, X } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import GlossyIcon from '../components/GlossyIcon';

export default function ReviewQueuePage({ items, onUpdateDemoStatus }) {
  const [formState, setFormState] = useState({});

  const getDraft = (item) =>
    formState[item.id] || {
      owner_name: item.proposed_owner || 'Nishi',
      owner_email: 'chopdanishi.11@gmail.com',
      due_date: item.proposed_due_date || '2026-12-08',
    };

  const updateField = (id, field, value) => {
    setFormState((prev) => ({
      ...prev,
      [id]: { ...getDraft(items.find((i) => i.id === id)), [field]: value },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-blue-100/90 p-5">
        <div className="flex items-center gap-3">
          <GlossyIcon icon={ClipboardCheck} tone="amber" size="md" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Human Review Queue</h2>
            <p className="text-xs text-slate-500">
              Incomplete action items are held here—never auto-created with guessed owners or dates
            </p>
          </div>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200/80">
          Demo UI Only (No Live Webhook)
        </span>
      </div>

      {items.length === 0 ? (
        <div className="glass-card rounded-3xl border border-blue-100 p-12 text-center text-sm text-slate-500">
          No items in the review queue.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const draft = getDraft(item);
            const isPending = item.review_status === 'PENDING_REVIEW';

            return (
              <div
                key={item.id}
                className="glass-card rounded-3xl border border-blue-100/90 p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{item.task_title}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      From: {item.meeting_title} • Row ID: {item.id.slice(0, 8)}…
                    </p>
                  </div>
                  <StatusBadge status={item.review_status} />
                </div>

                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/75 p-3.5 text-xs text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <span className="font-bold">Flagged Reason:</span> {item.review_reason}
                  </div>
                </div>

                <div className="mt-3 rounded-2xl border border-blue-100/80 bg-white/85 p-3.5 text-xs italic text-slate-600">
                  Transcript Evidence: &ldquo;{item.evidence}&rdquo;
                </div>

                {isPending && (
                  <div className="mt-5 grid grid-cols-1 gap-3 border-t border-blue-100 pt-4 sm:grid-cols-4">
                    <input
                      type="text"
                      value={draft.owner_name}
                      onChange={(e) => updateField(item.id, 'owner_name', e.target.value)}
                      placeholder="Confirmed Owner"
                      className="rounded-xl border border-blue-100 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-400"
                    />
                    <input
                      type="email"
                      value={draft.owner_email}
                      onChange={(e) => updateField(item.id, 'owner_email', e.target.value)}
                      placeholder="Owner Email"
                      className="rounded-xl border border-blue-100 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-400"
                    />
                    <input
                      type="date"
                      value={draft.due_date}
                      onChange={(e) => updateField(item.id, 'due_date', e.target.value)}
                      className="rounded-xl border border-blue-100 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-400"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateDemoStatus(item.id, 'APPROVED')}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve (Demo)
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateDemoStatus(item.id, 'REJECTED')}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
