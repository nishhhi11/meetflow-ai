import GlossyIcon from './GlossyIcon';

export default function PageHeader({ icon, tone = 'blue', title, subtitle, right }) {
  return (
    <div className="glass-card flex flex-col justify-between gap-4 rounded-3xl border border-blue-100/90 p-5 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3.5">
        <GlossyIcon icon={icon} tone={tone} size="md" />
        <div>
          <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {right && <div className="flex flex-wrap items-center gap-2.5">{right}</div>}
    </div>
  );
}
