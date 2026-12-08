import {
  FileText,
  Sparkles,
  CheckCircle2,
  ListChecks,
  UserCheck,
  ArrowRight,
} from 'lucide-react';
import GlossyIcon from './GlossyIcon';

const STEPS = [
  {
    title: 'Transcript',
    detail: 'Form or Webhook intake',
    icon: FileText,
    tone: 'cyan',
  },
  {
    title: 'AI Analysis',
    detail: 'Gemini JSON + evidence',
    icon: Sparkles,
    tone: 'blue',
  },
  {
    title: 'Decisions',
    detail: 'Verified agreements',
    icon: CheckCircle2,
    tone: 'indigo',
  },
  {
    title: 'Tasks',
    detail: 'Owner & date validated',
    icon: ListChecks,
    tone: 'emerald',
  },
  {
    title: 'Human Approval',
    detail: 'Review & minutes gate',
    icon: UserCheck,
    tone: 'amber',
  },
];

export default function AutomationFlow() {
  return (
    <section className="glass-card rounded-3xl border border-blue-100/90 p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Meeting Automation Flow</h2>
          <p className="text-xs text-slate-500">
            End-to-end MeetFlow AI pipeline with hallucination guard &amp; mandatory human approval
          </p>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/70">
          5-Stage Pipeline
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {STEPS.map((step, index) => (
          <div key={step.title} className="relative flex">
            <div className="flex w-full items-center gap-3 rounded-2xl border border-blue-100/80 bg-white/85 p-3.5 shadow-sm transition hover:border-blue-200 hover:bg-white">
              <GlossyIcon icon={step.icon} tone={step.tone} size="sm" />
              <div className="min-w-0">
                <p className="text-sm font-bold leading-snug text-slate-900">{step.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-slate-500">{step.detail}</p>
              </div>
            </div>
            {index < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 top-1/2 z-10 hidden w-4 -translate-y-1/2 items-center justify-center lg:flex"
              >
                <ArrowRight className="h-3.5 w-3.5 text-blue-400" />
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
