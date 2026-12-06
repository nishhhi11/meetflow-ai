import { useState } from 'react';
import { CheckSquare, Calendar, User } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import GlossyIcon from '../components/GlossyIcon';

export default function TasksPage({ tasks }) {
  const [filter, setFilter] = useState('ALL');

  const filtered = tasks.filter((t) => {
    if (filter === 'ALL') return true;
    return t.status === filter;
  });

  return (
    <div className="space-y-6">
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-blue-100/90 p-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">Action Tracker</h2>
          <p className="text-xs text-slate-500">
            Tasks created only after owner, deadline, and transcript evidence validation
          </p>
        </div>

        <div className="flex gap-2">
          {['ALL', 'OPEN', 'COMPLETED'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                filter === tab
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-blue-50 text-slate-600 hover:bg-blue-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-3xl border border-blue-100 p-12 text-center text-sm text-slate-500">
          No tasks match the selected filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((task) => (
            <article
              key={task.id}
              className="glass-card glass-card-hover rounded-3xl border border-blue-100/90 p-5"
            >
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
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
