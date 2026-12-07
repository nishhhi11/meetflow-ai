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
  RefreshCw,
  LogOut,
  UserCheck,
} from 'lucide-react';
import RobotMascot from '../components/RobotMascot';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'organizer', 'member'] },
  { id: 'meetings', label: 'Meetings', icon: CalendarDays, roles: ['admin', 'organizer', 'member'] },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, roles: ['admin', 'organizer', 'member'] },
  { id: 'review', label: 'Review Queue', icon: ClipboardCheck, badgeKey: 'review', roles: ['admin', 'organizer'] },
  { id: 'minutes', label: 'Minutes Approval', icon: FileCheck2, badgeKey: 'minutes', roles: ['admin', 'organizer', 'member'] },
  { id: 'notifications', label: 'Notifications', icon: Bell, roles: ['admin', 'organizer'] },
];

export default function DashboardLayout({
  activePage,
  onNavigate,
  badges = {},
  member,
  isLive = false,
  loading = false,
  onRefresh,
  onSignOut,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = member?.role || 'member';
  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(role));

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const currentNav = visibleNav.find((item) => item.id === activePage) || visibleNav[0];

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
          {visibleNav.map((item) => {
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

      {/* Authenticated Member Card + Sign Out */}
      <div className="mt-6 space-y-2.5">
        <div className="rounded-2xl border border-blue-100 bg-white/90 p-3.5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <UserCheck className="h-4 w-4 shrink-0 text-blue-600" />
              <span className="truncate text-xs font-extrabold text-slate-900">
                {member?.display_name || member?.email}
              </span>
            </div>
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase text-blue-700 ring-1 ring-blue-200/70">
              {role}
            </span>
          </div>
          <p className="mt-1 truncate text-[11px] text-slate-500">{member?.email}</p>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-blue-100 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen overflow-x-hidden">
      <aside className="hidden w-68 shrink-0 border-r border-blue-100/90 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderSidebar()}</div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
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

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                  isLive
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : loading
                      ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isLive ? 'bg-emerald-500' : loading ? 'bg-blue-500 animate-pulse' : 'bg-rose-500'
                  }`}
                />
                {isLive ? 'LIVE DATA' : loading ? 'CONNECTING' : 'SYNC ERROR'}
              </span>

              {onRefresh && (
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={loading}
                  aria-label="Refresh Supabase data"
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-bold text-blue-700 shadow-xs transition hover:bg-blue-50 disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
