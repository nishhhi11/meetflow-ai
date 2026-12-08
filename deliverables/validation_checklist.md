# Validation Checklist for Hallucinations & Missing Information

Implemented across `Meeting Analyzer (Gemini)`, `Structured Output Parser`, `Validate AI Output`, `Dedupe and Classify Tasks`, `MeetFlow AI - Review Queue (Supabase)`, and `MeetFlow AI - Minutes Approval`.

---

## 1. Schema & JSON Integrity Checks
- [x] **Structured JSON enforcement**: `Structured Output Parser` (`autoFix: true`) validates all required top-level keys (`meeting_title`, `meeting_date`, `summary`, `decisions`, `suggestions`, `action_items`, `ambiguities`, `open_questions`) before downstream processing.
- [x] **Token budget protection**: `Google Gemini Chat Model` uses `maxOutputTokens: 65536` (`temperature: 0`) so thinking tokens do not truncate JSON mid-stream.
- [x] **Code-level schema guard (`Validate AI Output`)**: Rejects non-object responses, empty `summary`, or non-array `decisions` / `action_items` / `open_questions` (`INVALID_JSON` / `INVALID_SCHEMA`).

## 2. Anti-Hallucination & Evidence Verification (`Validate AI Output`)
- [x] **Verbatim transcript evidence required**: Every task and decision must provide an `evidence` quote of at least 8 normalized characters (`norm(ev).length >= 8`) that appears as an exact substring inside the normalized transcript (`tNorm.indexOf(n) !== -1`).
- [x] **No invented owners**: `owner` is matched strictly against the confirmed `team_members` list (`name`, `email`, or unique first name). Unmatched or ambiguous owners yield `ownerVerified = false` and `owner_email = null`.
- [x] **No invented deadlines**: `due_date` must pass strict `YYYY-MM-DD` calendar validation (`isoDate(due)`), must not precede `meeting_date`, and the quoted `evidence` must contain a temporal expression (`timeWords` regex: digits, weekday names, `tomorrow`, `today`, `next week`, `end of`, `eod`, `eow`, `eom`, or month names).
- [x] **Decision vs. suggestion separation**: System prompt classifies floated/unconfirmed ideas under `suggestions` rather than `decisions`, and `Validate AI Output` flags each decision with `supported: evidenceOk(d.evidence)`.

## 3. Missing / Ambiguous Information Handling (`Dedupe and Classify Tasks`)
- [x] **Divert incomplete tasks to `review_queue`**: Any task with `issues.length > 0` (missing title, missing/unverified evidence, missing/unverified owner, missing/unsupported due date, `ambiguity_note`, or `requires_review === true`) is classified `INCOMPLETE` and inserted into `review_queue` instead of `tasks`.
- [x] **Deduplication**: `READY` tasks compute `dedupe_key` (`norm(meeting_title)|meeting_date|norm(task_title)|owner_email`) and check existing Supabase `tasks` so retries do not create duplicate tasks.
- [x] **Human confirmation before task creation**: `MeetFlow AI - Review Queue (Supabase)` (`oj3guckopBREa64R`) requires non-empty `task_title`, `owner_name`, `owner_email`, and `YYYY-MM-DD` `due_date` before `APPROVE` inserts a `HUMAN_REVIEWED` task. `REJECT` marks the item `REJECTED` without creating a task.

## 4. Minutes Distribution Safeguard
- [x] **Mandatory human approval gate**: `MeetFlow AI` saves minutes as `PENDING_APPROVAL` and notifies only the organizer.
- [x] **No unapproved attendee emails**: `MeetFlow AI - Minutes Approval` (`nNVAkDPV2z8acJC9`) sends minutes to attendees only on explicit `APPROVE`, logs delivery in `notification_logs`, sets `meetings.status = 'COMPLETED'`, and sets `meeting_minutes.sent_at`.
