import { useEffect, useRef, useState } from 'react';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardPage from './pages/DashboardPage';
import MeetingsPage from './pages/MeetingsPage';
import TasksPage from './pages/TasksPage';
import ReviewQueuePage from './pages/ReviewQueuePage';
import MinutesApprovalPage from './pages/MinutesApprovalPage';
import NotificationsPage from './pages/NotificationsPage';
import LoginPage from './pages/LoginPage';
import RobotMascot from './components/RobotMascot';
import { useAuth } from './hooks/useAuth';
import { useMeetflowData } from './hooks/useMeetflowData';
import {
  submitMeetingTranscript,
  submitReviewQueueDecision,
  submitMinutesDecision,
  updateTaskStatus,
} from './services/meetflowService';

const POLL_INITIAL_DELAY_MS = 10000;
const POLL_INTERVAL_MS = 12000;
const POLL_MAX_DURATION_MS = 240000;

function findTrackedMeeting(meetings, tracked) {
  if (!tracked || !Array.isArray(meetings)) return null;
  const targetTitle = tracked.title.trim().toLowerCase();
  const targetDate = tracked.date;
  const targetOrganizer = tracked.organizerEmail;

  return (
    meetings.find((m) => {
      const titleMatch = (m.meeting_title || '').trim().toLowerCase() === targetTitle;
      const dateMatch = !targetDate || m.meeting_date === targetDate;
      const organizerMatch =
        !targetOrganizer ||
        !m.organizer_email ||
        m.organizer_email.trim().toLowerCase() === targetOrganizer;
      return titleMatch && dateMatch && organizerMatch;
    }) || null
  );
}

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [submissionNotice, setSubmissionNotice] = useState('');
  const [taskNotice, setTaskNotice] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');
  const [minutesNotice, setMinutesNotice] = useState('');
  const [trackedSubmission, setTrackedSubmission] = useState(null);
  const pollTimerRef = useRef(null);
  const reviewRefreshTimersRef = useRef([]);
  const minutesRefreshTimersRef = useRef([]);
  const inFlightRefreshRef = useRef(false);
  const meetingsRef = useRef([]);
  const {
    session,
    member,
    role,
    authLoading,
    authError,
    isSupabaseConfigured,
    signIn,
    signOut,
  } = useAuth();

  const isAuthenticated = Boolean(session && member && member.is_active);

  const { data, loading, error, isLive, refresh } = useMeetflowData({
    enabled: isAuthenticated,
    role,
  });

  useEffect(() => {
    meetingsRef.current = data.meetings;
  }, [data.meetings]);

  useEffect(() => {
    if (!trackedSubmission || !isLive) return undefined;
    const match = findTrackedMeeting(data.meetings, trackedSubmission);
    if (!match || !match.status || match.status === 'PROCESSING') return undefined;

    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      if (pollTimerRef.current) {
        clearTimeout(pollTimerRef.current);
        pollTimerRef.current = null;
      }
      setTrackedSubmission(null);
      setSubmissionNotice(
        `Meeting "${trackedSubmission.title}" finished processing (${match.status.replace(/_/g, ' ').toLowerCase()}).`
      );
    });
    return () => {
      active = false;
    };
  }, [data.meetings, trackedSubmission, isLive]);

  useEffect(() => {
    if (!trackedSubmission || !isLive) return undefined;
    let cancelled = false;

    const scheduleNext = (delayMs) => {
      if (cancelled) return;
      pollTimerRef.current = setTimeout(async () => {
        if (cancelled) return;
        const elapsed = Date.now() - trackedSubmission.startedAt;
        if (elapsed >= POLL_MAX_DURATION_MS) {
          setTrackedSubmission(null);
          return;
        }

        const currentMatch = findTrackedMeeting(meetingsRef.current, trackedSubmission);
        if (currentMatch && currentMatch.status && currentMatch.status !== 'PROCESSING') {
          setTrackedSubmission(null);
          return;
        }

        if (!inFlightRefreshRef.current) {
          inFlightRefreshRef.current = true;
          try {
            await refresh();
          } finally {
            inFlightRefreshRef.current = false;
          }
        }

        if (!cancelled && Date.now() - trackedSubmission.startedAt < POLL_MAX_DURATION_MS) {
          scheduleNext(POLL_INTERVAL_MS);
        } else if (!cancelled) {
          setTrackedSubmission(null);
        }
      }, delayMs);
    };

    scheduleNext(POLL_INITIAL_DELAY_MS);

    return () => {
      cancelled = true;
      if (pollTimerRef.current) {
        clearTimeout(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };
  }, [trackedSubmission, isLive, refresh]);

  useEffect(() => {
    return () => {
      reviewRefreshTimersRef.current.forEach((t) => clearTimeout(t));
      minutesRefreshTimersRef.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <RobotMascot size={72} animate />
        <p className="text-sm font-bold text-slate-700">Verifying workspace session…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginPage
        onSignIn={signIn}
        authLoading={authLoading}
        authError={authError}
        isSupabaseConfigured={isSupabaseConfigured}
      />
    );
  }

  const isPrivileged = role === 'admin' || role === 'organizer';
  const safePage =
    !isPrivileged && (activePage === 'review' || activePage === 'notifications')
      ? 'dashboard'
      : activePage;

  const { meetings, tasks, reviewQueue, minutesList, notifications, activity } = data;

  const handleSubmitTranscript = async (payload) => {
    await submitMeetingTranscript(payload);
    setSubmissionNotice(
      `Transcript "${payload.meeting_title}" sent to MeetFlow AI. Refreshing Supabase records every 12s until processing completes…`
    );
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    setTrackedSubmission({
      title: payload.meeting_title.trim(),
      date: payload.meeting_date,
      organizerEmail: (payload.organizer_email || '').trim().toLowerCase(),
      startedAt: Date.now(),
    });
    return null;
  };

  const handleUpdateTaskStatus = async (task) => {
    const nextStatus = task.status === 'COMPLETED' ? 'OPEN' : 'COMPLETED';
    await updateTaskStatus(task.id, nextStatus);
    await refresh();
    setTaskNotice(
      `Task "${task.task_title}" marked as ${nextStatus === 'COMPLETED' ? 'Completed' : 'Open'}.`
    );
  };

  const handleResolveReviewItem = async (id, decision, draft) => {
    const target = reviewQueue.find((r) => r.id === id);
    const normalized = String(decision || '').toUpperCase();
    const webhookDecision = normalized === 'APPROVE' || normalized === 'APPROVED' ? 'APPROVE' : 'REJECT';

    await submitReviewQueueDecision({
      review_id: id,
      decision: webhookDecision,
      owner_name: draft?.owner_name,
      owner_email: draft?.owner_email,
      due_date: draft?.due_date,
    });

    setReviewNotice(
      webhookDecision === 'APPROVE'
        ? `Approved "${target?.task_title || id}". Task creation and Supabase sync are running…`
        : `Rejected "${target?.task_title || id}". Updating Supabase review status…`
    );

    reviewRefreshTimersRef.current.forEach((t) => clearTimeout(t));
    await refresh();
    reviewRefreshTimersRef.current = [3500, 9000].map((delay) =>
      setTimeout(() => {
        refresh();
      }, delay)
    );
  };

  const handleResolveMinutes = async (min, decision) => {
    const normalized = String(decision || '').toUpperCase();
    const webhookDecision = normalized === 'APPROVE' || normalized === 'APPROVED' ? 'APPROVE' : 'REJECT';

    await submitMinutesDecision({
      meeting_id: min.meeting_id,
      decision: webhookDecision,
    });

    setMinutesNotice(
      webhookDecision === 'APPROVE'
        ? `Approved minutes for "${min.meeting_title}". Distributing to attendees and updating Supabase…`
        : `Rejected draft minutes for "${min.meeting_title}". Updating Supabase approval status…`
    );

    minutesRefreshTimersRef.current.forEach((t) => clearTimeout(t));
    await refresh();
    minutesRefreshTimersRef.current = [3500, 9000].map((delay) =>
      setTimeout(() => {
        refresh();
      }, delay)
    );
  };

  const badges = {
    review: reviewQueue.filter((r) => r.review_status === 'PENDING_REVIEW').length,
    minutes: minutesList.filter((m) => m.approval_status === 'PENDING_APPROVAL').length,
  };

  return (
    <DashboardLayout
      activePage={safePage}
      onNavigate={setActivePage}
      badges={badges}
      member={member}
      isLive={isLive}
      loading={loading}
      onRefresh={refresh}
      onSignOut={signOut}
    >
      {error && safePage !== 'dashboard' && (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
        >
          <span>Supabase read error: {error}</span>
          <button
            type="button"
            onClick={refresh}
            className="rounded-xl bg-white px-3 py-1 font-bold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      )}

      {safePage === 'dashboard' && (
        <DashboardPage
          meetings={meetings}
          tasks={tasks}
          reviewQueue={reviewQueue}
          minutesList={minutesList}
          activity={activity}
          loading={loading}
          error={error}
          onRefresh={refresh}
          onNavigate={setActivePage}
        />
      )}
      {safePage === 'meetings' && (
        <MeetingsPage
          meetings={meetings}
          submissionNotice={submissionNotice}
          onDismissNotice={() => setSubmissionNotice('')}
          onSubmitTranscript={handleSubmitTranscript}
        />
      )}
      {safePage === 'tasks' && (
        <TasksPage
          tasks={tasks}
          taskNotice={taskNotice}
          onDismissNotice={() => setTaskNotice('')}
          onUpdateTaskStatus={handleUpdateTaskStatus}
        />
      )}
      {safePage === 'review' && (
        <ReviewQueuePage
          items={reviewQueue}
          reviewNotice={reviewNotice}
          onDismissNotice={() => setReviewNotice('')}
          onResolveItem={handleResolveReviewItem}
        />
      )}
      {safePage === 'minutes' && (
        <MinutesApprovalPage
          minutesList={minutesList}
          minutesNotice={minutesNotice}
          onDismissNotice={() => setMinutesNotice('')}
          onResolveMinutes={handleResolveMinutes}
        />
      )}
      {safePage === 'notifications' && <NotificationsPage notifications={notifications} />}
    </DashboardLayout>
  );
}
