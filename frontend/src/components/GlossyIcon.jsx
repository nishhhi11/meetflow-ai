const TONE_MAP = {
  blue: 'from-sky-400 via-blue-500 to-blue-600 shadow-blue-500/25',
  indigo: 'from-indigo-400 via-blue-500 to-indigo-600 shadow-indigo-500/25',
  emerald: 'from-emerald-400 via-teal-500 to-emerald-600 shadow-emerald-500/25',
  amber: 'from-amber-300 via-amber-500 to-orange-500 shadow-amber-500/25',
  violet: 'from-violet-400 via-indigo-500 to-purple-600 shadow-violet-500/25',
  cyan: 'from-cyan-300 via-sky-500 to-blue-600 shadow-sky-500/25',
};

export default function GlossyIcon({ icon: Icon, tone = 'blue', size = 'md' }) {
  const dimensions =
    size === 'sm'
      ? 'h-9 w-9 rounded-xl'
      : size === 'lg'
        ? 'h-12 w-12 rounded-2xl'
        : 'h-11 w-11 rounded-2xl';

  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center bg-gradient-to-br ${
        TONE_MAP[tone] || TONE_MAP.blue
      } ${dimensions} shadow-lg ring-1 ring-white/60`}
    >
      <span className="pointer-events-none absolute inset-x-1 top-1 h-1/2 rounded-t-xl bg-gradient-to-b from-white/55 to-transparent" />
      {Icon && <Icon className={`${iconSize} relative text-white drop-shadow-sm`} strokeWidth={2.1} />}
    </div>
  );
}
