import { FileCheck2, Send, XCircle, Users } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import GlossyIcon from '../components/GlossyIcon';

export default function MinutesApprovalPage({ minutesList, onUpdateMinutesStatus }) {
  return (
    <div className="space-y-6">
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-blue-100/90 p-5">
        <div className="flex items-center gap-3">
          <GlossyIcon icon={FileCheck2} tone="indigo" size="md" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Minutes Approval Gate</h2>
            <p className="text-xs text-slate-500">
              Attendee distribution is blocked until the organizer explicitly approves the draft
            </p>
          </div>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/80">
          Demo UI Only (No Emails Sent)
        </span>
      </div>

      <div className="space-y-5">
        {minutesList.map((min) => {
          const isPending = min.approval_status === 'PENDING_APPROVAL';
          return (
            <div key={min.id} className="glass-card rounded-3xl border border-blue-100/90 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-blue-100 pb-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">{min.meeting_title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {min.meeting_date} • Meeting ID: {min.meeting_id.slice(0, 8)}…
                  </p>
                </div>
                <StatusBadge status={min.approval_status} />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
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
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-700">
                      {min.decisions.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="rounded-2xl border border-blue-100/80 bg-white/85 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <Users className="h-3.5 w-3.5 text-blue-500" />
                      Attendee Recipients
                    </p>
                    <ul className="mt-2 space-y-1 text-xs font-medium text-slate-700">
                      {min.attendees.map((email) => (
                        <li key={email}>{email}</li>
                      ))}
                    </ul>
                  </div>

                  {isPending && (
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateMinutesStatus(min.id, 'APPROVED')}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition hover:brightness-105"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Approve &amp; Distribute (Demo)
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateMinutesStatus(min.id, 'REJECTED')}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject Draft (Demo)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
