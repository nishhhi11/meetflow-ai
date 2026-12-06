// Clearly labeled demo preview data reflecting the live MeetFlow AI schema & workflow states.

export const DEMO_MEETINGS = [
  {
    id: 'cc49a600-40bc-40be-80ff-701b02730b20',
    meeting_title: '[TEST] MeetFlow AI Live Integration Test',
    meeting_date: '2026-12-04',
    organizer_email: 'chopdanishi.11@gmail.com',
    attendees: ['chopdanishi.11@gmail.com', 'nishiichopda.11@gmail.com'],
    status: 'AWAITING_REVIEW_AND_MINUTES_APPROVAL',
    summary:
      'Team confirmed Supabase as the primary database for MeetFlow AI and agreed to keep human approval mandatory before sending minutes to attendees.',
    decisions: [
      {
        decision: 'Use Supabase as the primary database for MeetFlow AI',
        evidence: 'We all agreed to use Supabase as the primary database for MeetFlow AI.',
      },
      {
        decision: 'Keep human approval mandatory before sending minutes to attendees',
        evidence: 'Everyone also agreed to keep human approval mandatory before sending minutes to attendees.',
      },
    ],
    open_questions: ['Should we add Slack notifications in phase 2?'],
    tasks_count: 2,
    review_count: 1,
  },
  {
    id: '91a2c440-118b-4a7e-9c12-40b11288101a',
    meeting_title: 'Q4 Product & Architecture Sync',
    meeting_date: '2026-12-02',
    organizer_email: 'chopdanishi.11@gmail.com',
    attendees: ['chopdanishi.11@gmail.com', 'nishiichopda.11@gmail.com'],
    status: 'COMPLETED',
    summary:
      'Aligned on pale-blue SaaS UI direction, finalized n8n error-handling sub-workflow, and approved weekly sprint cadence.',
    decisions: [
      {
        decision: 'Adopt Tailwind CSS v4 with pale-blue and white SaaS styling',
        evidence: 'Let us standardize on Tailwind CSS v4 with the pale-blue and white dashboard theme.',
      },
    ],
    open_questions: [],
    tasks_count: 3,
    review_count: 0,
  },
  {
    id: '4f881e12-8b9a-45e0-a201-7c33109921bc',
    meeting_title: 'Client Onboarding Workflow Review',
    meeting_date: '2026-11-29',
    organizer_email: 'nishiichopda.11@gmail.com',
    attendees: ['chopdanishi.11@gmail.com', 'nishiichopda.11@gmail.com'],
    status: 'AWAITING_MINUTES_APPROVAL',
    summary:
      'Reviewed onboarding checklist automation and verified duplicate-submission prevention across retry runs.',
    decisions: [
      {
        decision: 'Enforce deterministic dedupe_key on tasks',
        evidence: 'Every task must use a deterministic dedupe_key so retries never duplicate.',
      },
    ],
    open_questions: ['Do we need PDF export for archived minutes?'],
    tasks_count: 2,
    review_count: 0,
  },
];

export const DEMO_TASKS = [
  {
    id: '47d6a8ff-8570-406c-bf11-72769804795e',
    meeting_title: '[TEST] MeetFlow AI Live Integration Test',
    task_title: 'Finalize Case Study 143 validation checklist',
    description: 'Complete and verify the hallucination and missing-field validation checklist.',
    owner: 'Nishi',
    owner_email: 'chopdanishi.11@gmail.com',
    due_date: '2026-12-06',
    evidence: 'Nishi: For action items, I will finalize the Case Study 143 validation checklist by 2026-12-06.',
    status: 'OPEN',
    classification: 'AUTO_READY',
  },
  {
    id: 'c8791a5a-016e-498a-a569-b6ceb88eb536',
    meeting_title: '[TEST] MeetFlow AI Live Integration Test',
    task_title: 'Prepare final demo slides',
    description: 'Create the final presentation slides for the project demo.',
    owner: 'Nishii',
    owner_email: 'nishiichopda.11@gmail.com',
    due_date: '2026-12-07',
    evidence: 'Nishii: I will prepare the final demo slides by 2026-12-07.',
    status: 'OPEN',
    classification: 'AUTO_READY',
  },
  {
    id: '7d12b009-3f41-42c8-9a00-112233445566',
    meeting_title: 'Q4 Product & Architecture Sync',
    task_title: 'Verify Supabase RLS service_role permissions',
    description: 'Run read-only privilege checks across all seven Supabase tables.',
    owner: 'Nishi',
    owner_email: 'chopdanishi.11@gmail.com',
    due_date: '2026-12-04',
    evidence: 'Nishi will verify the Supabase RLS permissions by 2026-12-04.',
    status: 'COMPLETED',
    classification: 'HUMAN_REVIEWED',
  },
];

export const DEMO_REVIEW_QUEUE = [
  {
    id: '23d96be4-9ba7-491e-a279-ba2f50d8803e',
    meeting_id: 'cc49a600-40bc-40be-80ff-701b02730b20',
    meeting_title: '[TEST] MeetFlow AI Live Integration Test',
    task_title: 'Update UI color palette',
    description: 'Update the UI color palette.',
    proposed_owner: '',
    proposed_due_date: null,
    evidence: 'someone should update the UI color palette soon, though we haven\'t assigned an owner or date yet.',
    review_reason: 'Owner not stated; Due date not stated; Ambiguity: The task lacks an assigned owner and a specific deadline.',
    review_status: 'PENDING_REVIEW',
  },
];

export const DEMO_MINUTES = [
  {
    id: 'e8811d57-3842-422b-81f2-1c7dab8c5a92',
    meeting_id: 'cc49a600-40bc-40be-80ff-701b02730b20',
    meeting_title: '[TEST] MeetFlow AI Live Integration Test',
    meeting_date: '2026-12-04',
    approval_status: 'PENDING_APPROVAL',
    attendees: ['chopdanishi.11@gmail.com', 'nishiichopda.11@gmail.com'],
    summary:
      'Team confirmed Supabase as the primary database for MeetFlow AI and agreed to keep human approval mandatory before sending minutes to attendees.',
    decisions: [
      'Use Supabase as the primary database for MeetFlow AI',
      'Keep human approval mandatory before sending minutes to attendees',
    ],
    open_questions: ['Should we add Slack notifications in phase 2?'],
  },
  {
    id: 'a9012f33-7b12-409e-991a-998877665544',
    meeting_id: '4f881e12-8b9a-45e0-a201-7c33109921bc',
    meeting_title: 'Client Onboarding Workflow Review',
    meeting_date: '2026-11-29',
    approval_status: 'PENDING_APPROVAL',
    attendees: ['chopdanishi.11@gmail.com', 'nishiichopda.11@gmail.com'],
    summary:
      'Reviewed onboarding checklist automation and verified duplicate-submission prevention across retry runs.',
    decisions: ['Enforce deterministic dedupe_key on tasks'],
    open_questions: ['Do we need PDF export for archived minutes?'],
  },
];

export const DEMO_NOTIFICATIONS = [
  {
    id: '252f8921-0373-4f2e-b5ae-a899ce937093',
    notification_type: 'REVIEW_ITEMS_ALERT',
    recipient_email: 'chopdanishi.11@gmail.com',
    subject: 'Action needed: 1 task(s) need review - [TEST] MeetFlow AI Live Integration Test',
    delivery_status: 'SENT',
    sent_at: '2026-12-06 13:30 UTC',
  },
  {
    id: '6ded8299-ec95-4c81-8981-1579bc813347',
    notification_type: 'TASK_ASSIGNED',
    recipient_email: 'chopdanishi.11@gmail.com',
    subject: 'New task assigned: Finalize Case Study 143 validation checklist',
    delivery_status: 'SENT',
    sent_at: '2026-12-06 13:30 UTC',
  },
  {
    id: 'c4463490-bcb5-4e2e-886f-7de8b50ac7ad',
    notification_type: 'TASK_ASSIGNED',
    recipient_email: 'nishiichopda.11@gmail.com',
    subject: 'New task assigned: Prepare final demo slides',
    delivery_status: 'SENT',
    sent_at: '2026-12-06 13:30 UTC',
  },
  {
    id: 'ee3e739b-d919-4b55-a60d-60d9860cc8e4',
    notification_type: 'MINUTES_APPROVAL_REQUEST',
    recipient_email: 'chopdanishi.11@gmail.com',
    subject: 'Approve meeting minutes: [TEST] MeetFlow AI Live Integration Test',
    delivery_status: 'SENT',
    sent_at: '2026-12-06 13:30 UTC',
  },
];

export const DEMO_ACTIVITY = [
  {
    id: 'act-1',
    title: 'Minutes approval draft emailed to organizer',
    detail: 'chopdanishi.11@gmail.com • Meeting awaits approval',
    time: 'Just now',
    tone: 'amber',
  },
  {
    id: 'act-2',
    title: '1 incomplete task routed to Review Queue',
    detail: 'Update UI color palette — missing owner & due date',
    time: '2 min ago',
    tone: 'indigo',
  },
  {
    id: 'act-3',
    title: '2 verified tasks created & owners notified',
    detail: 'Nishi (2026-12-06) & Nishii (2026-12-07)',
    time: '2 min ago',
    tone: 'emerald',
  },
  {
    id: 'act-4',
    title: 'Gemini extracted 2 decisions with transcript evidence',
    detail: '[TEST] MeetFlow AI Live Integration Test',
    time: '3 min ago',
    tone: 'blue',
  },
];
