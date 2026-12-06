import { Mail } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import GlossyIcon from '../components/GlossyIcon';

export default function NotificationsPage({ notifications }) {
  return (
    <div className="space-y-6">
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-blue-100/90 p-5">
        <div className="flex items-center gap-3">
          <GlossyIcon icon={Mail} tone="cyan" size="md" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Notification Logs</h2>
            <p className="text-xs text-slate-500">
              Email audit trail for task assignments, review alerts, and minutes approvals
            </p>
          </div>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/70">
          {notifications.length} Demo Entries
        </span>
      </div>

      <div className="glass-card overflow-hidden rounded-3xl border border-blue-100/90 p-6">
        {notifications.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">No notification logs yet.</p>
        ) : (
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
                {notifications.map((n) => (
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
        )}
      </div>
    </div>
  );
}
