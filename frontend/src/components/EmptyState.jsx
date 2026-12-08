import GlossyIcon from './GlossyIcon';

export default function EmptyState({
  icon,
  tone = 'blue',
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={`glass-card flex flex-col items-center justify-center rounded-3xl border border-dashed border-blue-200/90 px-6 py-12 text-center ${className}`}
    >
      <GlossyIcon icon={icon} tone={tone} size="lg" />
      <h3 className="mt-4 text-sm font-extrabold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-2xl border border-blue-200 bg-white px-4 py-2 text-xs font-bold text-blue-700 shadow-xs transition hover:bg-blue-50"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
