const BADGE_STYLES = {
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
  APPROVED: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
  SENT: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
  OPEN: 'bg-sky-50 text-sky-700 ring-sky-200/80',
  AUTO_READY: 'bg-blue-50 text-blue-700 ring-blue-200/80',
  HUMAN_REVIEWED: 'bg-indigo-50 text-indigo-700 ring-indigo-200/80',
  PROCESSING: 'bg-sky-50 text-sky-700 ring-sky-200/80',
  PENDING_REVIEW: 'bg-amber-50 text-amber-700 ring-amber-200/80',
  PENDING_APPROVAL: 'bg-amber-50 text-amber-700 ring-amber-200/80',
  AWAITING_REVIEW_AND_MINUTES_APPROVAL: 'bg-amber-50 text-amber-700 ring-amber-200/80',
  AWAITING_MINUTES_APPROVAL: 'bg-amber-50 text-amber-700 ring-amber-200/80',
  REJECTED: 'bg-rose-50 text-rose-700 ring-rose-200/80',
  FAILED: 'bg-rose-50 text-rose-700 ring-rose-200/80',
};

const LABELS = {
  AWAITING_REVIEW_AND_MINUTES_APPROVAL: 'Needs Review & Approval',
  AWAITING_MINUTES_APPROVAL: 'Awaiting Minutes Approval',
  PENDING_REVIEW: 'Pending Review',
  PENDING_APPROVAL: 'Pending Approval',
  AUTO_READY: 'Auto Ready',
  HUMAN_REVIEWED: 'Human Reviewed',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase();
  const style = BADGE_STYLES[key] || 'bg-slate-100 text-slate-700 ring-slate-200';
  const label = LABELS[key] || key.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {label}
    </span>
  );
}
