import { useState } from 'react';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardPage from './pages/DashboardPage';
import MeetingsPage from './pages/MeetingsPage';
import TasksPage from './pages/TasksPage';
import ReviewQueuePage from './pages/ReviewQueuePage';
import MinutesApprovalPage from './pages/MinutesApprovalPage';
import NotificationsPage from './pages/NotificationsPage';
import {
  DEMO_MEETINGS,
  DEMO_TASKS,
  DEMO_REVIEW_QUEUE,
  DEMO_MINUTES,
  DEMO_NOTIFICATIONS,
  DEMO_ACTIVITY,
} from './data/demoData';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [meetings, setMeetings] = useState(DEMO_MEETINGS);
  const [tasks, setTasks] = useState(DEMO_TASKS);
  const [reviewQueue, setReviewQueue] = useState(DEMO_REVIEW_QUEUE);
  const [minutesList, setMinutesList] = useState(DEMO_MINUTES);
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);
  const [activity, setActivity] = useState(DEMO_ACTIVITY);

  const pushActivity = (title, detail, tone = 'blue') => {
    setActivity((prev) => [
      { id: `act-${Date.now()}`, title, detail, time: 'Just now (Demo)', tone },
      ...prev,
    ]);
  };

  const handleAddDemoMeeting = (payload) => {
    const id = `demo-${Date.now()}`;
    const newMeeting = {
      id,
      meeting_title: payload.meeting_title,
      meeting_date: payload.meeting_date,
      organizer_email: payload.organizer_email,
      attendees: payload.attendees,
      status: 'AWAITING_MINUTES_APPROVAL',
      summary: 'Demo preview entry added locally. Live AI extraction runs via n8n when connected.',
      decisions: [],
      open_questions: [],
      tasks_count: 0,
      review_count: 0,
    };
    setMeetings((prev) => [newMeeting, ...prev]);
    pushActivity('Demo transcript submitted', payload.meeting_title, 'blue');
    return id;
  };

  const handleToggleDemoTask = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === 'COMPLETED' ? 'OPEN' : 'COMPLETED' } : t
      )
    );
  };

  const handleResolveReviewItem = (id, status, draft) => {
    const target = reviewQueue.find((r) => r.id === id);
    setReviewQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, review_status: status } : item))
    );
    if (status === 'APPROVED' && target && draft) {
      setTasks((prev) => [
        {
          id: `task-${Date.now()}`,
          meeting_title: target.meeting_title,
          task_title: target.task_title,
          description: target.description,
          owner: draft.owner_name,
          owner_email: draft.owner_email,
          due_date: draft.due_date,
          evidence: target.evidence,
          status: 'OPEN',
          classification: 'HUMAN_REVIEWED',
        },
        ...prev,
      ]);
      pushActivity('Review item approved (Demo)', `${target.task_title} → ${draft.owner_name}`, 'emerald');
    } else if (target) {
      pushActivity('Review item rejected (Demo)', target.task_title, 'amber');
    }
  };

  const handleResolveMinutes = (min, status) => {
    setMinutesList((prev) =>
      prev.map((item) => (item.id === min.id ? { ...item, approval_status: status } : item))
    );
    if (status === 'APPROVED') {
      setMeetings((prev) =>
        prev.map((m) => (m.id === min.meeting_id ? { ...m, status: 'COMPLETED' } : m))
      );
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          notification_type: 'MINUTES_DISTRIBUTED',
          recipient_email: min.attendees.join(', '),
          subject: `Meeting Minutes: ${min.meeting_title} (${min.meeting_date})`,
          delivery_status: 'SENT',
          sent_at: 'Just now (Demo)',
        },
        ...prev,
      ]);
      pushActivity('Minutes approved (Demo)', min.meeting_title, 'emerald');
    } else {
      pushActivity('Minutes draft rejected (Demo)', min.meeting_title, 'amber');
    }
  };

  const badges = {
    review: reviewQueue.filter((r) => r.review_status === 'PENDING_REVIEW').length,
    minutes: minutesList.filter((m) => m.approval_status === 'PENDING_APPROVAL').length,
  };

  return (
    <DashboardLayout activePage={activePage} onNavigate={setActivePage} badges={badges}>
      {activePage === 'dashboard' && (
        <DashboardPage
          meetings={meetings}
          tasks={tasks}
          reviewQueue={reviewQueue}
          minutesList={minutesList}
          activity={activity}
          onNavigate={setActivePage}
        />
      )}
      {activePage === 'meetings' && (
        <MeetingsPage meetings={meetings} onAddDemoMeeting={handleAddDemoMeeting} />
      )}
      {activePage === 'tasks' && (
        <TasksPage tasks={tasks} onToggleDemoTask={handleToggleDemoTask} />
      )}
      {activePage === 'review' && (
        <ReviewQueuePage items={reviewQueue} onResolveDemoItem={handleResolveReviewItem} />
      )}
      {activePage === 'minutes' && (
        <MinutesApprovalPage minutesList={minutesList} onResolveMinutes={handleResolveMinutes} />
      )}
      {activePage === 'notifications' && <NotificationsPage notifications={notifications} />}
    </DashboardLayout>
  );
}
