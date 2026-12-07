import { useEffect, useState } from 'react';
import { X, Sparkles, Loader2 } from 'lucide-react';

const EMAIL_RE = /^[^@ ]+@[^@ ]+[.][^@ ]+$/;

export default function SubmitTranscriptModal({
  open,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    meeting_title: '',
    meeting_date: new Date().toISOString().slice(0, 10),
    organizer_email: 'chopdanishi.11@gmail.com',
    attendee_emails: 'chopdanishi.11@gmail.com, nishiichopda.11@gmail.com',
    meeting_transcript: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const title = form.meeting_title.trim();
    const date = form.meeting_date.trim();
    const org = form.organizer_email.trim().toLowerCase();
    const attendees = form.attendee_emails
      .split(/[,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const uniqueAttendees = attendees.filter((a, i) => attendees.indexOf(a) === i);
    const transcript = form.meeting_transcript.trim();
    const words = transcript.split(/\s+/).filter(Boolean);

    if (!title) return setError('Meeting title is required.');
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)) {
      return setError('Valid meeting date (YYYY-MM-DD) is required.');
    }
    if (!EMAIL_RE.test(org)) return setError('Valid organizer email is required.');
    if (uniqueAttendees.length === 0 || uniqueAttendees.some((a) => !EMAIL_RE.test(a))) {
      return setError('Provide at least one valid comma-separated attendee email.');
    }
    if (transcript.length < 50 || words.length < 8) {
      return setError(
        'Transcript must be at least 50 characters and 8 words for reliable extraction.'
      );
    }

    setError('');
    setSubmitting(true);
    try {
      await onSubmit({
        meeting_title: title,
        meeting_date: date,
        organizer_email: org,
        attendees: uniqueAttendees,
        transcript,
      });
      setForm((prev) => ({ ...prev, meeting_title: '', meeting_transcript: '' }));
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to submit transcript. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-transcript-title"
    >
      <div className="glass-card max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-blue-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-blue-100 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-600" />
            <h3 id="submit-transcript-title" className="text-lg font-extrabold text-slate-900">
              Submit Meeting Transcript
            </h3>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-blue-50 hover:text-slate-600 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs font-bold text-slate-700">
              Meeting Title
              <input
                type="text"
                disabled={submitting}
                value={form.meeting_title}
                onChange={(e) => setForm({ ...form, meeting_title: e.target.value })}
                placeholder="e.g. Sprint 2 Planning"
                className="mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-blue-400 disabled:bg-slate-50"
              />
            </label>
            <label className="block text-xs font-bold text-slate-700">
              Meeting Date
              <input
                type="date"
                disabled={submitting}
                value={form.meeting_date}
                onChange={(e) => setForm({ ...form, meeting_date: e.target.value })}
                className="mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-blue-400 disabled:bg-slate-50"
              />
            </label>
          </div>

          <label className="block text-xs font-bold text-slate-700">
            Organizer Email
            <input
              type="email"
              disabled={submitting}
              value={form.organizer_email}
              onChange={(e) => setForm({ ...form, organizer_email: e.target.value })}
              className="mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-blue-400 disabled:bg-slate-50"
            />
          </label>

          <label className="block text-xs font-bold text-slate-700">
            Attendee Emails (comma separated)
            <input
              type="text"
              disabled={submitting}
              value={form.attendee_emails}
              onChange={(e) => setForm({ ...form, attendee_emails: e.target.value })}
              className="mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-blue-400 disabled:bg-slate-50"
            />
          </label>

          <label className="block text-xs font-bold text-slate-700">
            Meeting Transcript / Notes
            <textarea
              rows={5}
              disabled={submitting}
              value={form.meeting_transcript}
              onChange={(e) => setForm({ ...form, meeting_transcript: e.target.value })}
              placeholder="Paste at least 50 characters and 8 words..."
              className="mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-blue-400 disabled:bg-slate-50"
            />
          </label>

          <p className="rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2 text-[11px] font-semibold text-blue-700">
            Live Pipeline: Sends transcript to MeetFlow AI (n8n + Gemini) and refreshes Supabase
            records automatically once processing completes.
          </p>

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {submitting ? 'Submitting…' : 'Submit Transcript'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
