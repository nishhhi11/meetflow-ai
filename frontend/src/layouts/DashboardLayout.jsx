import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  FileCheck2,
  Bell,
  Menu,
  X,
  Database,
  Sparkles,
} from 'lucide-react';
import RobotMascot from '../components/RobotMascot';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'meetings', label: 'Meetings', icon: CalendarDays },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'review', label: 'Review Queue', icon: ClipboardCheck, badgeKey: 'review' },
  { id: 'minutes', label: 'Minutes Approval', icon: FileCheck2, badgeKey: 'minutes' },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

export default function DashboardLayout({
  activePage,
  onNavigate,
  badges = {},
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const currentNav = NAV_ITEMS.find((item) => item.id === activePage) || NAV_ITEMS[0];

  const renderSidebar = () => (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-white via-[#F6FAFF] to-[#EBF3FF] px-4 py-6">
      <div>
        <div className="mb-7 flex items-center gap-3 rounded-2xl border border-blue-100 bg-white/90 px-3 py-2.5 shadow-sm">
          <RobotMascot size={42} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-base font-extrabold tracking-tight text-slate-900">
                MeetFlow
              </span>
              <span className="rounded-md bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                AI
              </span>
            </div>
            <p className="truncate text-[11px] font-medium text-slate-500">
              Minutes &amp; Action Tracker
            </p>
          </div>
        </div>

        <nav className="space-y-1.5" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            const badgeCount = item.badgeKey ? badges[item.badgeKey] || 0 : 0;

            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md shadow-blue-500/25'
                    : 'text-slate-600 hover:bg-blue-50/90 hover:text-blue-700'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 rounded-2xl border border-blue-100 bg-white/85 p-3.5 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
          <Database className="h-3.5 w-3.5 text-blue-600" />
          <span>UI Preview Mode</span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
          Interactive demo state only. Live Supabase &amp; n8n webhook calls are disabled.
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen overflow-x-hidden">
      <aside className="hidden w-68 shrink-0 border-r border-blue-100/90 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderSidebar()}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 border-r border-blue-100 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-xl p-1.5 text-slate-500 hover:bg-blue-50"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebar()}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-blue-100/80 bg-white/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-blue-100 bg-white p-2 text-slate-700 shadow-xs hover:bg-blue-50 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                {currentNav.label}
              </h1>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50/90 px-3 py-1 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              Demo Data Preview
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
