import { useState } from 'react';
import { Mail, Search } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';

export default function NotificationsPage({ notifications }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  const filtered = notifications.filter((n) => {
    const matchesStatus = statusFilter === 'ALL' || n.delivery_status === statusFilter;
    const matchesType = typeFilter === 'ALL' || n.notification_type === typeFilter;
    const matchesQuery =
      n.recipient_email.toLowerCase().includes(query.toLowerCase()) ||
      n.subject.toLowerCase().includes(query.toLowerCase());
    return matchesStatus && matchesType && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Mail}
        tone="cyan"
        title="Notification Logs"
        subtitle="Email audit trail for task assignments, review alerts, and minutes approvals"
        right={
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/70">
            {filtered.length} Shown
          </span>
        }
      />

      <div className="glass-card flex flex-col justify-between gap-3 rounded-3xl border border-blue-100/90 p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Search notifications"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by recipient or subject..."
            className="w-full rounded-2xl border border-blue-100 bg-white py-2 pl-10 pr-4 text-sm text-slate-800 outline-none focus:border-blue-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'SENT', 'FAILED'].map((tab) => (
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
            aria-label="Filter by notification type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-blue-100 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-blue-400"
          >
            <option value="ALL">All Types</option>
            <option value="TASK_ASSIGNED">TASK_ASSIGNED</option>
            <option value="REVIEW_ITEMS_ALERT">REVIEW_ITEMS_ALERT</option>
            <option value="MINUTES_APPROVAL_REQUEST">MINUTES_APPROVAL_REQUEST</option>
            <option value="MINUTES_DISTRIBUTED">MINUTES_DISTRIBUTED</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Mail}
          tone="cyan"
          title="No matching notifications"
          description="Adjust your search or status/type filters to inspect logs."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setStatusFilter('ALL');
            setTypeFilter('ALL');
          }}
        />
      ) : (
        <div className="glass-card overflow-hidden rounded-3xl border border-blue-100/90 p-5 sm:p-6">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-blue-100 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Recipient</th>
                  <th className="pb-3">Subject</th>
                  <th className="pb-3">Sent At</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {filtered.map((n) => (
                  <tr key={n.id} className="hover:bg-blue-50/40">
                    <td className="py-3.5 pr-4 text-xs font-bold text-blue-700">
                      {n.notification_type}
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium text-slate-700">
                      {n.recipient_email}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-600">{n.subject}</td>
                    <td className="py-3.5 pr-4 text-xs text-slate-500">{n.sent_at}</td>
                    <td className="py-3.5">
                      <StatusBadge status={n.delivery_status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
