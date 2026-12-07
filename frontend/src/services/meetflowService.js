import { supabase, isSupabaseConfigured } from '../lib/supabase';

const DEFAULT_INTAKE_WEBHOOK_URL =
  'https://amank09.app.n8n.cloud/webhook/meetflow-ai-intake-api';
const DEFAULT_REVIEW_QUEUE_WEBHOOK_URL =
  'https://amank09.app.n8n.cloud/webhook/meetflow-review-queue-supabase-api';
const DEFAULT_MINUTES_APPROVAL_WEBHOOK_URL =
  'https://amank09.app.n8n.cloud/webhook/meetflow-minutes-approval-api';

async function postWebhookJson(url, bodyPayload, { timeoutMs = 15000, label = 'n8n webhook' } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyPayload),
      signal: controller.signal,
    });

    let body = null;
    const text = await res.text();
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        body = { message: text };
      }
    }

    if (!res.ok) {
      throw new Error(
        body?.message || `Webhook request failed with status ${res.status}.`
      );
    }

    return body || { message: 'Workflow was started' };
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error(`Request timed out while contacting the ${label}.`, { cause: err });
    }
    throw new Error(err?.message || `Network error while contacting the ${label}.`, {
      cause: err,
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function submitMeetingTranscript(payload, { timeoutMs = 15000 } = {}) {
  const url = import.meta.env.VITE_N8N_INTAKE_WEBHOOK_URL || DEFAULT_INTAKE_WEBHOOK_URL;
  return postWebhookJson(
    url,
    {
      meeting_title: payload.meeting_title,
      meeting_date: payload.meeting_date,
      organizer_email: payload.organizer_email,
      attendee_emails: payload.attendees,
      meeting_transcript: payload.transcript,
    },
    { timeoutMs, label: 'n8n intake webhook' }
  );
}

export async function submitReviewQueueDecision(payload, { timeoutMs = 15000 } = {}) {
  const url =
    import.meta.env.VITE_N8N_REVIEW_QUEUE_WEBHOOK_URL || DEFAULT_REVIEW_QUEUE_WEBHOOK_URL;
  const reviewId = String(payload?.review_id || '').trim();
  const decision = String(payload?.decision || '').trim().toUpperCase();

  if (!reviewId) {
    throw new Error('Review item ID is required.');
  }
  if (decision !== 'APPROVE' && decision !== 'REJECT') {
    throw new Error('Review decision must be APPROVE or REJECT.');
  }

  const body = { review_id: reviewId, decision };
  if (decision === 'APPROVE') {
    const ownerName = String(payload?.owner_name || '').trim();
    const ownerEmail = String(payload?.owner_email || '').trim().toLowerCase();
    const dueDate = String(payload?.due_date || '').trim();
    if (!ownerName || !ownerEmail || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(dueDate)) {
      throw new Error('Approval requires owner name, valid owner email, and due date (YYYY-MM-DD).');
    }
    body.owner_name = ownerName;
    body.owner_email = ownerEmail;
    body.due_date = dueDate;
  }

  return postWebhookJson(url, body, { timeoutMs, label: 'n8n review queue webhook' });
}

export async function submitMinutesDecision(payload, { timeoutMs = 15000 } = {}) {
  const url =
    import.meta.env.VITE_N8N_MINUTES_APPROVAL_WEBHOOK_URL ||
    DEFAULT_MINUTES_APPROVAL_WEBHOOK_URL;
  const meetingId = String(payload?.meeting_id || '').trim();
  const decision = String(payload?.decision || '').trim().toUpperCase();

  if (!meetingId) {
    throw new Error('Meeting ID is required to submit a minutes decision.');
  }
  if (decision !== 'APPROVE' && decision !== 'REJECT') {
    throw new Error('Minutes decision must be APPROVE or REJECT.');
  }

  return postWebhookJson(
    url,
    { meeting_id: meetingId, decision },
    { timeoutMs, label: 'n8n minutes approval webhook' }
  );
}

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function normalizeDecisionItem(item) {
  if (typeof item === 'string') return item;
  if (item && typeof item === 'object') return item.decision || item.decision_text || '';
  return '';
}

function formatActivityTime(iso) {
  if (!iso) return 'Unknown time';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export async function fetchMeetings(role = 'member') {
  if (role === 'member') {
    const { data, error } = await supabase
      .from('member_meetings_view')
      .select('id, meeting_title, meeting_date, summary, status, created_at')
      .order('meeting_date', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }

  const { data, error } = await supabase
    .from('meetings')
    .select('id, meeting_key, meeting_title, meeting_date, organizer_name, organizer_email, attendees, transcript, summary, status, dashboard_url, created_at, updated_at')
    .order('meeting_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchTasks(role = 'member') {
  const selectCols =
    role === 'member'
      ? 'id, meeting_id, meeting_key, dedupe_key, task_title, description, owner, owner_email, due_date, evidence, ambiguity_note, status, classification, created_at, updated_at'
      : 'id, meeting_id, meeting_key, dedupe_key, task_title, description, owner, owner_email, due_date, evidence, ambiguity_note, status, classification, created_at, updated_at, meetings(meeting_title)';

  const { data, error } = await supabase
    .from('tasks')
    .select(selectCols)
    .order('due_date', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function updateTaskStatus(taskId, nextStatus) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const id = String(taskId || '').trim();
  const status = String(nextStatus || '').trim().toUpperCase();
  if (!id) {
    throw new Error('Task ID is required.');
  }
  if (status !== 'OPEN' && status !== 'COMPLETED') {
    throw new Error('Task status must be OPEN or COMPLETED.');
  }

  const { data, error } = await supabase
    .from('tasks')
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('id, status, updated_at')
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to update task status in Supabase.', {
      cause: error,
    });
  }
  if (!data || data.status !== status) {
    throw new Error('Task status update was not confirmed by Supabase.');
  }
  return data;
}

export async function fetchDecisions() {
  const { data, error } = await supabase
    .from('decisions')
    .select('id, meeting_id, meeting_key, decision, evidence, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchReviewQueue() {
  const { data, error } = await supabase
    .from('review_queue')
    .select('id, meeting_id, meeting_key, task_title, description, proposed_owner, proposed_due_date, evidence, review_reason, review_status, reviewed_by, final_owner, final_owner_email, final_due_date, review_notes, reviewed_at, created_at, meetings(meeting_title)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchMeetingMinutes(role = 'member') {
  const selectCols =
    role === 'member'
      ? 'id, meeting_id, meeting_key, summary, decisions, action_items, open_questions, minutes_content, approval_status, approved_by, approved_at, sent_at, created_at'
      : 'id, meeting_id, meeting_key, summary, decisions, action_items, open_questions, minutes_content, approval_status, approved_by, approved_at, sent_at, created_at, meetings(meeting_title, meeting_date, attendees, organizer_email)';

  const { data, error } = await supabase
    .from('meeting_minutes')
    .select(selectCols)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchProcessingLogs() {
  const { data, error } = await supabase
    .from('processing_logs')
    .select('id, meeting_id, meeting_key, operation, log_level, message, details, created_at')
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return data || [];
}

export async function fetchNotificationLogs() {
  const { data, error } = await supabase
    .from('notification_logs')
    .select('id, meeting_id, meeting_key, task_id, recipient_email, notification_type, subject, delivery_status, error_message, sent_at, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchAllMeetflowData(role = 'member') {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase environment variables are not configured.');
  }

  const isPrivileged = role === 'admin' || role === 'organizer';

  const [
    rawMeetings,
    rawTasks,
    rawDecisions,
    rawReviews,
    rawMinutes,
    rawProcessingLogs,
    rawNotifications,
  ] = await Promise.all([
    fetchMeetings(role),
    fetchTasks(role),
    fetchDecisions(),
    isPrivileged ? fetchReviewQueue() : Promise.resolve([]),
    fetchMeetingMinutes(role),
    isPrivileged ? fetchProcessingLogs() : Promise.resolve([]),
    isPrivileged ? fetchNotificationLogs() : Promise.resolve([]),
  ]);

  const meetingById = new Map(rawMeetings.map((m) => [m.id, m]));
  const meetingTitleById = new Map(
    rawMeetings.map((m) => [m.id, m.meeting_title || 'Untitled Meeting'])
  );

  const decisionsByMeeting = new Map();
  rawDecisions.forEach((d) => {
    const list = decisionsByMeeting.get(d.meeting_id) || [];
    list.push({ decision: d.decision, evidence: d.evidence || '' });
    decisionsByMeeting.set(d.meeting_id, list);
  });

  const openQuestionsByMeeting = new Map();
  rawMinutes.forEach((min) => {
    openQuestionsByMeeting.set(
      min.meeting_id,
      asArray(min.open_questions).map((q) => (typeof q === 'string' ? q : String(q || '')))
    );
  });

  const taskCountByMeeting = new Map();
  rawTasks.forEach((t) => {
    taskCountByMeeting.set(t.meeting_id, (taskCountByMeeting.get(t.meeting_id) || 0) + 1);
  });

  const pendingReviewByMeeting = new Map();
  rawReviews.forEach((r) => {
    if (r.review_status === 'PENDING_REVIEW') {
      pendingReviewByMeeting.set(
        r.meeting_id,
        (pendingReviewByMeeting.get(r.meeting_id) || 0) + 1
      );
    }
  });

  const meetings = rawMeetings.map((m) => ({
    ...m,
    organizer_email: m.organizer_email || 'Restricted',
    attendees: asArray(m.attendees),
    summary: m.summary || 'Processing meeting transcript…',
    decisions: decisionsByMeeting.get(m.id) || [],
    open_questions: openQuestionsByMeeting.get(m.id) || [],
    tasks_count: taskCountByMeeting.get(m.id) || 0,
    review_count: pendingReviewByMeeting.get(m.id) || 0,
  }));

  const tasks = rawTasks.map((t) => ({
    ...t,
    meeting_title: t.meetings?.meeting_title || meetingTitleById.get(t.meeting_id) || 'Meeting',
    owner: t.owner || 'Unassigned',
    description: t.description || '',
    evidence: t.evidence || '',
  }));

  const reviewQueue = rawReviews.map((r) => ({
    ...r,
    meeting_title: r.meetings?.meeting_title || meetingTitleById.get(r.meeting_id) || 'Meeting',
    description: r.description || '',
    evidence: r.evidence || '',
  }));

  const minutesList = rawMinutes.map((min) => {
    const joined = min.meetings || meetingById.get(min.meeting_id) || {};
    const attendees = asArray(joined.attendees);
    if (joined.organizer_email && !attendees.includes(joined.organizer_email)) {
      attendees.push(joined.organizer_email);
    }
    return {
      ...min,
      meeting_title: joined.meeting_title || meetingTitleById.get(min.meeting_id) || 'Meeting',
      meeting_date: joined.meeting_date || '',
      attendees,
      summary: min.summary || '',
      decisions: asArray(min.decisions).map(normalizeDecisionItem).filter(Boolean),
      open_questions: asArray(min.open_questions).map((q) =>
        typeof q === 'string' ? q : String(q || '')
      ),
    };
  });

  const notifications = rawNotifications.map((n) => ({
    ...n,
    sent_at: formatActivityTime(n.sent_at || n.created_at),
  }));

  const activity = [
    ...rawProcessingLogs.map((l) => ({
      id: `proc-${l.id}`,
      sortAt: l.created_at || '',
      title: `${l.operation}: ${l.log_level || 'INFO'}`,
      detail: l.message || '',
      time: formatActivityTime(l.created_at),
      tone: l.log_level === 'ERROR' ? 'amber' : 'blue',
    })),
    ...rawNotifications.map((n) => ({
      id: `notif-${n.id}`,
      sortAt: n.sent_at || n.created_at || '',
      title: `${n.notification_type} (${n.delivery_status})`,
      detail: `${n.recipient_email} • ${n.subject || ''}`,
      time: formatActivityTime(n.sent_at || n.created_at),
      tone: n.delivery_status === 'SENT' ? 'emerald' : 'amber',
    })),
  ]
    .sort((a, b) => String(b.sortAt).localeCompare(String(a.sortAt)))
    .slice(0, 10);

  return {
    meetings,
    tasks,
    reviewQueue,
    minutesList,
    notifications,
    activity,
  };
}
