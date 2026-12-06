import { useState } from 'react';
import { CalendarDays, Search, Users, MessageSquareQuote, HelpCircle, PlusCircle, X } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import GlossyIcon from '../components/GlossyIcon';

export default function MeetingsPage({ meetings }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(meetings[0] || null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const filtered = meetings.filter(
    (m) =>
      m.meeting_title.toLowerCase().includes(query.toLowerCase()) ||
      m.organizer_email.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="glass-card flex flex-col justify-between gap-4 rounded-3xl border border-blue-100/90 p-5 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search meetings by title or organizer..."
            className="w-full rounded-2xl border border-blue-100 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowSubmitModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition hover:brightness-105"
        >
          <PlusCircle className="h-4 w-4" />
          Submit Transcript (Demo)
        </button>
      </div>

      {/* List + Detail */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-2">
          {filtered.length === 0 ? (
            <div className="glass-card rounded-3xl border border-blue-100 p-8 text-center text-sm text-slate-500">
              No meetings match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((m) => {
              const isSelected = selected?.id === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelected(m)}
                  className={`glass-card w-full rounded-3xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-blue-400 ring-2 ring-blue-200/80'
                      : 'border-blue-100/90 hover:border-blue-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <GlossyIcon icon={CalendarDays} tone="blue" size="sm" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{m.meeting_title}</p>
                        <p className="text-xs text-slate-500">{m.meeting_date}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={m.status} />
                    <span className="text-xs font-medium text-slate-500">
                      {m.attendees.length} attendees
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Meeting Detail */}
        <div className="glass-card rounded-3xl border border-blue-100/90 p-6 lg:col-span-3">
          {!selected ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Select a meeting to inspect its summary, decisions, and open questions.
            </p>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-blue-100 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">{selected.meeting_title}</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {selected.meeting_date} • Organizer: {selected.organizer_email}
                  </p>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Executive Summary
                </h3>
                <p className="mt-2 rounded-2xl border border-blue-100/80 bg-white/80 p-4 text-sm leading-relaxed text-slate-700">
                  {selected.summary}
                </p>
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <MessageSquareQuote className="h-3.5 w-3.5 text-blue-500" />
                  Verified Decisions ({selected.decisions.length})
                </h3>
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
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-blue-100/80 bg-white/80 p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Users className="h-3.5 w-3.5 text-blue-500" />
                    Attendees
                  </h3>
                  <ul className="mt-2 space-y-1 text-xs font-medium text-slate-700">
                    {selected.attendees.map((email) => (
                      <li key={email}>{email}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-blue-100/80 bg-white/80 p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <HelpCircle className="h-3.5 w-3.5 text-amber-500" />
                    Open Questions
                  </h3>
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

      {/* Demo Intake Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs">
          <div className="glass-card w-full max-w-lg rounded-3xl border border-blue-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-blue-100 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                Submit Meeting Transcript
              </h3>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-blue-50 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <p>
                In the live app, this form posts directly to your{' '}
                <code className="rounded bg-blue-50 px-1.5 py-0.5 text-xs font-semibold text-blue-700">
                  meetflow-ai-intake-api
                </code>{' '}
                n8n webhook.
              </p>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs font-medium text-amber-800">
                Demo Preview Only: Backend submission is intentionally disabled until Supabase
                &amp; webhook integration is enabled in the next phase.
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
