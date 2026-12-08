import GlossyIcon from './GlossyIcon';

export default function MetricCard({ title, value, subtitle, icon, tone = 'blue', onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="glass-card glass-card-hover w-full rounded-3xl border border-blue-100/90 p-5 text-left"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="min-h-8 text-xs font-semibold uppercase leading-4 tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
          {subtitle && <p className="mt-1.5 text-xs font-medium text-blue-700/80">{subtitle}</p>}
        </div>
        <GlossyIcon icon={icon} tone={tone} size="lg" />
      </div>
    </button>
  );
}
