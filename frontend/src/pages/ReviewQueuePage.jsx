import { useState } from 'react';
import { ClipboardCheck, AlertTriangle, Check, X, Search } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';

const EMAIL_RE = /^[^@ ]+@[^@ ]+[.][^@ ]+$/;

export default function ReviewQueuePage({
  items,
  reviewNotice = '',
  onDismissNotice,
  onResolveItem,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [formState, setFormState] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [confirmState, setConfirmState] = useState(null);
  const [submittingId, setSubmittingId] = useState(null);

  const getDraft = (item) =>
    formState[item.id] || {
      owner_name: item.proposed_owner || '',
      owner_email: item.proposed_owner_email || '',
      due_date: item.proposed_due_date || '',
    };

  const updateField = (item, field, value) => {
    setFormState((prev) => ({
      ...prev,
      [item.id]: { ...getDraft(item), [field]: value },
    }));
    setFormErrors((prev) => ({ ...prev, [item.id]: '' }));
  };

  const requestApprove = (item) => {
    const draft = getDraft(item);
    if (!draft.owner_name.trim()) {
      return setFormErrors((p) => ({ ...p, [item.id]: 'Confirmed owner name is required.' }));
    }
    if (!EMAIL_RE.test(draft.owner_email.trim())) {
      return setFormErrors((p) => ({ ...p, [item.id]: 'Valid owner email is required.' }));
    }
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(draft.due_date)) {
      return setFormErrors((p) => ({ ...p, [item.id]: 'Due date (YYYY-MM-DD) is required.' }));
    }
    setConfirmState({ item, decision: 'APPROVE', draft });
  };

  const handleConfirm = async () => {
    if (!confirmState || submittingId) return;
    const { item, decision, draft } = confirmState;
    setSubmittingId(item.id);
    setFormErrors((prev) => ({ ...prev, [item.id]: '' }));
    try {
      await onResolveItem(item.id, decision, draft);
      setConfirmState(null);
    } catch (err) {
      setFormErrors((prev) => ({
        ...prev,
        [item.id]: err?.message || 'Failed to submit review decision. Please try again.',
      }));
      setConfirmState(null);
    } finally {
      setSubmittingId(null);
    }
  };

  const filtered = items.filter((item) => {
    const matchesStatus = statusFilter === 'ALL' || item.review_status === statusFilter;
    const matchesQuery =
      item.task_title.toLowerCase().includes(query.toLowerCase()) ||
      item.meeting_title.toLowerCase().includes(query.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ClipboardCheck}
        tone="amber"
        title="Human Review Queue"
        subtitle="Incomplete action items are held here—never auto-created with guessed owners or dates"
        right={
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200/80">
            Live n8n Review Workflow
          </span>
        }
      />

      {reviewNotice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-semibold text-emerald-900"
        >
          <span>{reviewNotice}</span>
          {onDismissNotice && (
            <button
              type="button"
              onClick={onDismissNotice}
              className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      <div className="glass-card flex flex-col justify-between gap-3 rounded-3xl border border-blue-100/90 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Search review queue"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search review items..."
            className="w-full rounded-2xl border border-blue-100 bg-white py-2 pl-10 pr-4 text-sm text-slate-800 outline-none focus:border-blue-400"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['ALL', 'PENDING_REVIEW', 'APPROVED', 'REJECTED'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                statusFilter === tab
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-blue-50 text-slate-600 hover:bg-blue-100'
              }`}
            >
              {tab.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          tone="amber"
          title="No review items found"
          description="All matching action items have clear owners and deadlines, or adjust your filters."
          actionLabel="Show All"
          onAction={() => {
            setQuery('');
            setStatusFilter('ALL');
          }}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const draft = getDraft(item);
            const isPending = item.review_status === 'PENDING_REVIEW';
            const err = formErrors[item.id];

            return (
              <div key={item.id} className="glass-card rounded-3xl border border-blue-100/90 p-6">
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
                  <div className="mt-5 space-y-3 border-t border-blue-100 pt-4">
                    {err && (
                      <p role="alert" className="text-xs font-semibold text-rose-600">
                        {err}
                      </p>
                    )}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <input
                        type="text"
                        aria-label="Confirmed owner name"
                        value={draft.owner_name}
                        onChange={(e) => updateField(item, 'owner_name', e.target.value)}
                        placeholder="Confirmed Owner"
                        className="rounded-xl border border-blue-100 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-400"
                      />
                      <input
                        type="email"
                        aria-label="Confirmed owner email"
                        value={draft.owner_email}
                        onChange={(e) => updateField(item, 'owner_email', e.target.value)}
                        placeholder="Owner Email"
                        className="rounded-xl border border-blue-100 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-400"
                      />
                      <input
                        type="date"
                        aria-label="Confirmed due date"
                        value={draft.due_date}
                        onChange={(e) => updateField(item, 'due_date', e.target.value)}
                        className="rounded-xl border border-blue-100 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-400"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={submittingId === item.id}
                          onClick={() => requestApprove(item)}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {submittingId === item.id ? 'Submitting…' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          disabled={submittingId === item.id}
                          onClick={() => {
                            setFormErrors((prev) => ({ ...prev, [item.id]: '' }));
                            setConfirmState({ item, decision: 'REJECT' });
                          }}
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        submitting={Boolean(submittingId)}
        title={
          confirmState?.decision === 'APPROVE'
            ? 'Approve Review Item?'
            : 'Reject Review Item?'
        }
        message={
          confirmState?.decision === 'APPROVE'
            ? `Assign "${confirmState?.item?.task_title}" to ${confirmState?.draft?.owner_name} (${confirmState?.draft?.owner_email}) due ${confirmState?.draft?.due_date}?`
            : `Reject "${confirmState?.item?.task_title}" so it will not become a task?`
        }
        note="Live Action: Submits your decision to MeetFlow AI (n8n), updates Supabase, and notifies the assigned owner if approved."
        confirmLabel={
          confirmState?.decision === 'APPROVE' ? 'Approve & Create Task' : 'Reject Item'
        }
        tone={confirmState?.decision === 'APPROVE' ? 'emerald' : 'rose'}
        onCancel={() => {
          if (!submittingId) setConfirmState(null);
        }}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
