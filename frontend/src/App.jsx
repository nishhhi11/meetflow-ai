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
  const [reviewQueue, setReviewQueue] = useState(DEMO_REVIEW_QUEUE);
  const [minutesList, setMinutesList] = useState(DEMO_MINUTES);

  const handleUpdateReviewStatus = (id, status) => {
    setReviewQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, review_status: status } : item))
    );
  };

  const handleUpdateMinutesStatus = (id, status) => {
    setMinutesList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, approval_status: status } : item))
    );
  };

  const badges = {
    review: reviewQueue.filter((r) => r.review_status === 'PENDING_REVIEW').length,
    minutes: minutesList.filter((m) => m.approval_status === 'PENDING_APPROVAL').length,
  };

  return (
    <DashboardLayout activePage={activePage} onNavigate={setActivePage} badges={badges}>
      {activePage === 'dashboard' && (
        <DashboardPage
          meetings={DEMO_MEETINGS}
          tasks={DEMO_TASKS}
          reviewQueue={reviewQueue}
          minutesList={minutesList}
          activity={DEMO_ACTIVITY}
          onNavigate={setActivePage}
        />
      )}
      {activePage === 'meetings' && <MeetingsPage meetings={DEMO_MEETINGS} />}
      {activePage === 'tasks' && <TasksPage tasks={DEMO_TASKS} />}
      {activePage === 'review' && (
        <ReviewQueuePage items={reviewQueue} onUpdateDemoStatus={handleUpdateReviewStatus} />
      )}
      {activePage === 'minutes' && (
        <MinutesApprovalPage
          minutesList={minutesList}
          onUpdateMinutesStatus={handleUpdateMinutesStatus}
        />
      )}
      {activePage === 'notifications' && (
        <NotificationsPage notifications={DEMO_NOTIFICATIONS} />
      )}
    </DashboardLayout>
  );
}
