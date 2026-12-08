import { useState } from 'react';
import { CheckSquare, Calendar, User, Search, CheckCircle2, RotateCcw, Loader2 } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import GlossyIcon from '../components/GlossyIcon';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';

export default function TasksPage({
  tasks,
  taskNotice = '',
  onDismissNotice,
  onUpdateTaskStatus,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [classFilter, setClassFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [taskErrors, setTaskErrors] = useState({});

  const handleToggleStatus = async (task) => {
    if (!onUpdateTaskStatus || updatingTaskId) return;
    setUpdatingTaskId(task.id);
    setTaskErrors((prev) => ({ ...prev, [task.id]: '' }));
    try {
      await onUpdateTaskStatus(task);
    } catch (err) {
      setTaskErrors((prev) => ({
        ...prev,
        [task.id]: err?.message || 'Failed to update task status.',
      }));
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const filtered = tasks.filter((t) => {
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchesClass = classFilter === 'ALL' || t.classification === classFilter;
    const matchesQuery =
      t.task_title.toLowerCase().includes(query.toLowerCase()) ||
      t.owner.toLowerCase().includes(query.toLowerCase()) ||
      t.meeting_title.toLowerCase().includes(query.toLowerCase());
    return matchesStatus && matchesClass && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={CheckSquare}
        tone="emerald"
        title="Action Tracker"
        subtitle="Tasks created only after owner, deadline, and transcript evidence validation"
        right={
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
            {tasks.length} Total Tasks
          </span>
        }
      />

      {taskNotice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-semibold text-emerald-900"
        >
          <span>{taskNotice}</span>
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

      <div className="glass-card flex flex-col justify-between gap-3 rounded-3xl border border-blue-100/90 p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Search tasks"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, owners, or meetings..."
            className="w-full rounded-2xl border border-blue-100 bg-white py-2 pl-10 pr-4 text-sm text-slate-800 outline-none focus:border-blue-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'OPEN', 'COMPLETED'].map((tab) => (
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
              {tab}
            </button>
          ))}
          <select
            aria-label="Filter by classification"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-xl border border-blue-100 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-blue-400"
          >
            <option value="ALL">All Sources</option>
            <option value="AUTO_READY">Auto Ready</option>
            <option value="HUMAN_REVIEWED">Human Reviewed</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          tone="emerald"
          title="No tasks match your filters"
          description="Adjust your search or status filter to view action items."
          actionLabel="Reset Filters"
          className="min-h-[280px]"
          onAction={() => {
            setQuery('');
            setStatusFilter('ALL');
            setClassFilter('ALL');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((task) => (
            <article
              key={task.id}
              className="glass-card glass-card-hover flex flex-col justify-between rounded-3xl border border-blue-100/90 p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <GlossyIcon
                      icon={CheckSquare}
                      tone={task.status === 'COMPLETED' ? 'emerald' : 'blue'}
                      size="sm"
                    />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{task.task_title}</h3>
                      <p className="mt-0.5 text-xs text-slate-500">{task.meeting_title}</p>
                    </div>
                  </div>
                  <StatusBadge status={task.status} />
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600">{task.description}</p>

                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <User className="h-3.5 w-3.5 text-blue-500" />
                    {task.owner}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Calendar className="h-3.5 w-3.5 text-blue-500" />
                    Due {task.due_date}
                  </span>
                  <StatusBadge status={task.classification} />
                </div>

                <div className="mt-3 rounded-2xl border border-blue-100/80 bg-white/80 p-3 text-[11px] italic text-slate-500">
                  Evidence: &ldquo;{task.evidence}&rdquo;
                </div>

                {taskErrors[task.id] && (
                  <p role="alert" className="mt-3 text-xs font-semibold text-rose-600">
                    {taskErrors[task.id]}
                  </p>
                )}
              </div>

              <div className="mt-4 flex justify-end border-t border-blue-100/70 pt-3">
                <button
                  type="button"
                  disabled={Boolean(updatingTaskId)}
                  onClick={() => handleToggleStatus(task)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    task.status === 'COMPLETED'
                      ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {updatingTaskId === task.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : task.status === 'COMPLETED' ? (
                    <RotateCcw className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {updatingTaskId === task.id
                    ? 'Updating…'
                    : task.status === 'COMPLETED'
                      ? 'Reopen Task'
                      : 'Mark Complete'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
