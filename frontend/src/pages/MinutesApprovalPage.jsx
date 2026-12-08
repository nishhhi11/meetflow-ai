import { useState } from 'react';
import { FileCheck2, Send, XCircle, Users, Search } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';

export default function MinutesApprovalPage({
  minutesList,
  minutesNotice = '',
  onDismissNotice,
  onResolveMinutes,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [confirmState, setConfirmState] = useState(null);
  const [submittingId, setSubmittingId] = useState(null);
  const [actionErrors, setActionErrors] = useState({});

  const handleConfirm = async () => {
    if (!confirmState || submittingId) return;
    const { min, decision } = confirmState;
    setSubmittingId(min.id);
    setActionErrors((prev) => ({ ...prev, [min.id]: '' }));
    try {
      await onResolveMinutes(min, decision);
      setConfirmState(null);
    } catch (err) {
      setActionErrors((prev) => ({
        ...prev,
        [min.id]: err?.message || 'Failed to submit minutes decision. Please try again.',
      }));
      setConfirmState(null);
    } finally {
      setSubmittingId(null);
    }
  };

  const filtered = minutesList.filter((m) => {
    const matchesStatus = statusFilter === 'ALL' || m.approval_status === statusFilter;
    const matchesQuery = m.meeting_title.toLowerCase().includes(query.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={FileCheck2}
        tone="indigo"
        title="Minutes Approval Gate"
        subtitle="Attendee distribution is blocked until the organizer explicitly approves the draft"
        right={
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/80">
            Live Approval Gate (Emails Sent on Approve)
          </span>
        }
      />

      {minutesNotice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-semibold text-emerald-900"
        >
          <span>{minutesNotice}</span>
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
            aria-label="Search minutes drafts"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search draft minutes..."
            className="w-full rounded-2xl border border-blue-100 bg-white py-2 pl-10 pr-4 text-sm text-slate-800 outline-none focus:border-blue-400"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['ALL', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED'].map((tab) => (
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
          icon={FileCheck2}
          tone="indigo"
          title="No matching minutes drafts"
          description="Try clearing your search or status filter."
          actionLabel="Show All"
          onAction={() => {
            setQuery('');
            setStatusFilter('ALL');
          }}
        />
      ) : (
        <div className="space-y-5">
          {filtered.map((min) => {
            const isPending = min.approval_status === 'PENDING_APPROVAL';
            const decisions = Array.isArray(min.decisions) ? min.decisions : [];
            const attendees = Array.isArray(min.attendees) ? min.attendees : [];

            return (
              <div key={min.id} className="glass-card rounded-3xl border border-blue-100/90 p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-blue-100 pb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">{min.meeting_title}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {min.meeting_date} • Meeting ID: {String(min.meeting_id || '').slice(0, 8)}…
                    </p>
                  </div>
                  <StatusBadge status={min.approval_status} />
                </div>

                <div className="mt-4 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
                  <div className="space-y-3 lg:col-span-2">
                    <div className="rounded-2xl border border-blue-100/80 bg-white/85 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Summary
                      </p>
                      <p className="mt-1.5 text-sm text-slate-700">{min.summary}</p>
                    </div>

                    <div className="rounded-2xl border border-blue-100/80 bg-white/85 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Decisions
                      </p>
                      {decisions.length === 0 ? (
                        <p className="mt-2 text-xs text-slate-500">No decisions recorded.</p>
                      ) : (
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-700">
                          {decisions.map((d, i) => (
                            <li key={i}>{typeof d === 'string' ? d : d?.decision || ''}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex-1 rounded-2xl border border-blue-100/80 bg-white/85 p-4">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                        <Users className="h-3.5 w-3.5 text-blue-500" />
                        Attendee Recipients
                      </p>
                      <ul className="mt-2 space-y-1 text-xs font-medium text-slate-700">
                        {attendees.map((email) => (
                          <li key={email} className="truncate">
                            {email}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {actionErrors[min.id] && (
                      <p role="alert" className="text-xs font-semibold text-rose-600">
                        {actionErrors[min.id]}
                      </p>
                    )}

                    {isPending && (
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          disabled={submittingId === min.id}
                          onClick={() => {
                            setActionErrors((prev) => ({ ...prev, [min.id]: '' }));
                            setConfirmState({ min, decision: 'APPROVE' });
                          }}
                          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Send className="h-3.5 w-3.5" />
                          {submittingId === min.id ? 'Submitting…' : 'Approve & Distribute'}
                        </button>
                        <button
                          type="button"
                          disabled={submittingId === min.id}
                          onClick={() => {
                            setActionErrors((prev) => ({ ...prev, [min.id]: '' }));
                            setConfirmState({ min, decision: 'REJECT' });
                          }}
                          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject Draft
                        </button>
                      </div>
                    )}
                  </div>
                </div>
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
            ? 'Approve & Distribute Minutes?'
            : 'Reject Draft Minutes?'
        }
        message={
          confirmState?.decision === 'APPROVE'
            ? `Approve minutes for "${confirmState?.min?.meeting_title}" and distribute to ${confirmState?.min?.attendees?.length || 0} attendee(s)?`
            : `Reject draft minutes for "${confirmState?.min?.meeting_title}"? Attendees will not receive any email.`
        }
        note={
          confirmState?.decision === 'APPROVE'
            ? 'Live Action: Marks minutes approved in Supabase, sets meeting to COMPLETED, and emails attendees via n8n.'
            : 'Live Action: Marks minutes rejected in Supabase without sending any email.'
        }
        confirmLabel={confirmState?.decision === 'APPROVE' ? 'Approve & Send' : 'Reject Draft'}
        tone={confirmState?.decision === 'APPROVE' ? 'blue' : 'rose'}
        onCancel={() => {
          if (!submittingId) setConfirmState(null);
        }}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
