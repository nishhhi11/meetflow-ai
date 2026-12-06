import { useState } from 'react';
import {
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  FileCheck2,
  ArrowRight,
  Clock,
  Inbox,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import RobotMascot from '../components/RobotMascot';
import MetricCard from '../components/MetricCard';
import AutomationFlow from '../components/AutomationFlow';
import StatusBadge from '../components/StatusBadge';
import GlossyIcon from '../components/GlossyIcon';
import EmptyState from '../components/EmptyState';

export default function DashboardPage({
  meetings,
  tasks,
  reviewQueue,
  minutesList,
  activity,
  onNavigate,
}) {
  const [viewMode, setViewMode] = useState('ready'); // ready | loading | empty | error

  const pendingReviews = reviewQueue.filter((r) => r.review_status === 'PENDING_REVIEW').length;
  const pendingMinutes = minutesList.filter((m) => m.approval_status === 'PENDING_APPROVAL').length;

  const shownMeetings = viewMode === 'empty' ? [] : meetings;
  const shownActivity = viewMode === 'empty' ? [] : activity;

  return (
    <div className="space-y-6">
      {/* Welcome Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-200/80 bg-gradient-to-br from-white via-[#EFF6FF] to-[#DBEAFE] p-6 shadow-lg shadow-blue-500/10 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-sky-300/20 blur-2xl" />
        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4 sm:items-center sm:gap-5">
            <div className="shrink-0 rounded-3xl border border-white/80 bg-white/85 p-2.5 shadow-md shadow-blue-500/10">
              <RobotMascot size={74} animate />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold text-blue-700">
                MeetFlow AI Assistant
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Welcome back, Nishi
              </h2>
              <p className="mt-1 max-w-xl text-sm text-slate-600">
                Convert meeting transcripts into verified decisions, tracked action items, and
                human-approved minutes—without inventing owners or deadlines.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('review')}
              className="inline-flex items-center gap-2 rounded-2xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-bold text-blue-700 shadow-xs transition hover:bg-blue-50"
            >
              Review Queue ({pendingReviews})
            </button>
            <button
              type="button"
              onClick={() => onNavigate('minutes')}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition hover:brightness-105"
            >
              Approve Minutes ({pendingMinutes})
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* UI State Preview Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-100 bg-white/80 px-4 py-2.5 text-xs">
        <span className="font-semibold text-slate-600">Dashboard State Preview:</span>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ready', label: 'Demo Data' },
            { id: 'loading', label: 'Loading' },
            { id: 'empty', label: 'Empty' },
            { id: 'error', label: 'Error' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setViewMode(opt.id)}
              className={`rounded-xl px-2.5 py-1 font-bold transition ${
                viewMode === opt.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-50 text-slate-600 hover:bg-blue-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'error' && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-rose-200 bg-rose-50/90 p-5 text-sm text-rose-800"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-bold">Simulated Connection Error</p>
              <p className="text-xs text-rose-700">
                Could not reach Supabase in preview mode. Switch back to Demo Data to inspect records.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setViewMode('ready')}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Metric Cards */}
      {viewMode === 'loading' ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Loading metrics">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card h-32 animate-pulse rounded-3xl border border-blue-100 p-5">
              <div className="h-3 w-24 rounded bg-blue-100" />
              <div className="mt-4 h-7 w-14 rounded bg-blue-200/70" />
              <div className="mt-3 h-3 w-32 rounded bg-blue-100/80" />
            </div>
          ))}
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Total Meetings"
            value={viewMode === 'empty' ? 0 : meetings.length}
            subtitle="Transcripts processed"
            icon={CalendarDays}
            tone="blue"
            onClick={() => onNavigate('meetings')}
          />
          <MetricCard
            title="Tasks Created"
            value={viewMode === 'empty' ? 0 : tasks.length}
            subtitle="Owner & deadline verified"
            icon={CheckSquare}
            tone="emerald"
            onClick={() => onNavigate('tasks')}
          />
          <MetricCard
            title="Pending Reviews"
            value={viewMode === 'empty' ? 0 : pendingReviews}
            subtitle="Missing owner or date"
            icon={ClipboardCheck}
            tone="amber"
            onClick={() => onNavigate('review')}
          />
          <MetricCard
            title="Minutes Awaiting Approval"
            value={viewMode === 'empty' ? 0 : pendingMinutes}
            subtitle="Held before attendee send"
            icon={FileCheck2}
            tone="indigo"
            onClick={() => onNavigate('minutes')}
          />
        </section>
      )}

      <AutomationFlow />

      {/* Recent Meetings & Activity */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="glass-card rounded-3xl border border-blue-100/90 p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Meetings</h2>
              <p className="text-xs text-slate-500">Latest transcripts and workflow status</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('meetings')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              View all →
            </button>
          </div>

          {viewMode === 'loading' ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-2xl bg-blue-100/50" />
              ))}
            </div>
          ) : shownMeetings.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No meetings yet"
              description="Submit a meeting transcript to generate verified decisions, tasks, and draft minutes."
              actionLabel="Go to Meetings"
              onAction={() => onNavigate('meetings')}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-blue-100 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <th className="pb-3">Meeting</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Tasks</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-50">
                  {shownMeetings.slice(0, 5).map((m) => (
                    <tr
                      key={m.id}
                      onClick={() => onNavigate('meetings')}
                      className="cursor-pointer transition hover:bg-blue-50/50"
                    >
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-slate-900">{m.meeting_title}</p>
                        <p className="text-xs text-slate-500">{m.organizer_email}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-medium text-slate-600">
                        {m.meeting_date}
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-semibold text-slate-700">
                        {m.tasks_count} ready
                        {m.review_count > 0 && (
                          <span className="ml-1.5 text-amber-600">• {m.review_count} review</span>
                        )}
                      </td>
                      <td className="py-3.5">
                        <StatusBadge status={m.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-card rounded-3xl border border-blue-100/90 p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
              <p className="text-xs text-slate-500">Latest pipeline &amp; notification events</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              Logs →
            </button>
          </div>

          {viewMode === 'loading' ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-blue-100/50" />
              ))}
            </div>
          ) : shownActivity.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No recent activity"
              description="Pipeline events and notification alerts will appear here."
            />
          ) : (
            <div className="space-y-3">
              {shownActivity.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 rounded-2xl border border-blue-100/70 bg-white/85 p-3 shadow-xs"
                >
                  <GlossyIcon icon={Clock} tone={item.tone} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900">{item.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{item.detail}</p>
                    <p className="mt-1 text-[10px] font-semibold text-blue-600">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
