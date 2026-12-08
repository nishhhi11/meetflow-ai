import { useState } from 'react';
import {
  CalendarDays,
  Search,
  Users,
  MessageSquareQuote,
  HelpCircle,
  PlusCircle,
  CheckCircle2,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import GlossyIcon from '../components/GlossyIcon';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import SubmitTranscriptModal from '../components/SubmitTranscriptModal';

const STATUS_FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'NEEDS_ACTION', label: 'Needs Action' },
  { id: 'COMPLETED', label: 'Completed' },
];

export default function MeetingsPage({
  meetings,
  submissionNotice = '',
  onDismissNotice,
  onSubmitTranscript,
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedId, setSelectedId] = useState(meetings[0]?.id || null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const filtered = meetings.filter((m) => {
    const matchesQuery =
      m.meeting_title.toLowerCase().includes(query.toLowerCase()) ||
      m.organizer_email.toLowerCase().includes(query.toLowerCase());
    if (!matchesQuery) return false;
    if (statusFilter === 'COMPLETED') return m.status === 'COMPLETED';
    if (statusFilter === 'NEEDS_ACTION') return m.status !== 'COMPLETED';
    return true;
  });

  const selected = filtered.find((m) => m.id === selectedId) || filtered[0] || null;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={CalendarDays}
        title="Meetings & Transcripts"
        subtitle="Inspect extracted summaries, verified decisions, and open questions"
        right={
          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/25 transition hover:brightness-105 sm:text-sm"
          >
            <PlusCircle className="h-4 w-4" />
            Submit Transcript
          </button>
        }
      />

      {submissionNotice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            {submissionNotice}
          </span>
          {onDismissNotice && (
            <button
              type="button"
              onClick={onDismissNotice}
              className="rounded-lg px-2 py-1 text-emerald-700 hover:bg-emerald-100"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* Search & Filter */}
      <div className="glass-card flex flex-col justify-between gap-3 rounded-3xl border border-blue-100/90 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Search meetings"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or organizer..."
            className="w-full rounded-2xl border border-blue-100 bg-white py-2 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                statusFilter === tab.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-blue-50 text-slate-600 hover:bg-blue-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No matching meetings"
          description="Try clearing your search or status filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setStatusFilter('ALL');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="space-y-3 lg:col-span-2">
            {filtered.map((m) => {
              const isSelected = selected?.id === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(m.id)}
                  className={`glass-card w-full rounded-3xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-blue-400 ring-2 ring-blue-200/80'
                      : 'border-blue-100/90 hover:border-blue-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <GlossyIcon icon={CalendarDays} tone="blue" size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{m.meeting_title}</p>
                      <p className="text-xs text-slate-500">{m.meeting_date}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={m.status} />
                    <span className="text-xs font-medium text-slate-500">
                      {m.attendees.length} {m.attendees.length === 1 ? 'attendee' : 'attendees'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="glass-card rounded-3xl border border-blue-100/90 p-6 lg:col-span-3">
            {selected && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-blue-100 pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      {selected.meeting_title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {selected.meeting_date} • Organizer: {selected.organizer_email}
                    </p>
                  </div>
                  <StatusBadge status={selected.status} />
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Executive Summary
                  </h4>
                  <p className="mt-2 rounded-2xl border border-blue-100/80 bg-white/80 p-4 text-sm leading-relaxed text-slate-700">
                    {selected.summary}
                  </p>
                </div>

                <div>
                  <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <MessageSquareQuote className="h-3.5 w-3.5 text-blue-500" />
                    Verified Decisions ({selected.decisions.length})
                  </h4>
                  {selected.decisions.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">No verified decisions recorded.</p>
                  ) : (
                    <div className="mt-2 space-y-2.5">
                      {selected.decisions.map((d, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-blue-100/80 bg-white/85 p-3.5"
                        >
                          <p className="text-sm font-semibold text-slate-900">{d.decision}</p>
                          <p className="mt-1 text-xs italic text-slate-500">
                            Evidence: &ldquo;{d.evidence}&rdquo;
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-blue-100/80 bg-white/80 p-4">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <Users className="h-3.5 w-3.5 text-blue-500" />
                      Attendees
                    </h4>
                    {selected.attendees.length === 0 ? (
                      <p className="mt-2 text-xs text-slate-500">Restricted or none listed.</p>
                    ) : (
                      <ul className="mt-2 space-y-1 text-xs font-medium text-slate-700">
                        {selected.attendees.map((email) => (
                          <li key={email} className="truncate">
                            {email}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="rounded-2xl border border-blue-100/80 bg-white/80 p-4">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <HelpCircle className="h-3.5 w-3.5 text-amber-500" />
                      Open Questions
                    </h4>
                    {selected.open_questions.length === 0 ? (
                      <p className="mt-2 text-xs text-slate-500">No open questions.</p>
                    ) : (
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
                        {selected.open_questions.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <SubmitTranscriptModal
        open={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        onSubmit={async (payload) => {
          const newId = await onSubmitTranscript(payload);
          if (newId) setSelectedId(newId);
        }}
      />
    </div>
  );
}
