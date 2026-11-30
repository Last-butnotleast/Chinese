import { useState } from 'react';
import { getErrorMessage } from '../../../shared/ui/form-feedback';
import { useScheduleIssueReminder } from '../data/issue-commands';
import { useIssueReminder } from '../data/issue-queries';

const reminderStatuses: Record<string, string> = {
  scheduled: 'Reminder scheduled.',
  delivered: 'Reminder delivered.',
  cancelled: 'Reminder cancelled.',
};

const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
});

type IssueReminderProps = { issueId: bigint; open: boolean; connected: boolean };

export function IssueReminder({ issueId, open, connected }: IssueReminderProps) {
  const [reminders, loading, query] = useIssueReminder(issueId);
  const scheduleReminder = useScheduleIssueReminder();
  const [scheduling, setScheduling] = useState(false);
  const [confirmedDueAt, setConfirmedDueAt] = useState<Date>();
  const [error, setError] = useState<string>();
  const [reminder] = reminders;
  const waiting = reminder?.status === 'scheduled';
  const pendingDueAt = waiting ? reminder.dueAt.toDate() : undefined;
  let reminderStatus = 'No reminder scheduled.';
  if (loading) reminderStatus = 'Loading your reminder…';
  if (query.isError) reminderStatus = 'Reminder status unavailable.';
  if (reminder) reminderStatus = reminderStatuses[reminder.status] ?? 'Reminder status unavailable.';

  async function schedule() {
    setScheduling(true);
    setError(undefined);
    setConfirmedDueAt(undefined);
    try {
      const dueAt = await scheduleReminder({ issueId });
      setConfirmedDueAt(dueAt.toDate());
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setScheduling(false);
    }
  }

  return (
    <section className="issue-reminder" aria-label="Issue reminder">
      <div className="issue-reminder-header">
        <div>
          <h3>Reminder</h3>
          <p role="status" aria-label={reminder ? 'Reminder status' : undefined}>{reminderStatus}</p>
        </div>
        {open && (
          <button
            type="button"
            className="button button-secondary"
            disabled={!connected || loading || scheduling || waiting}
            onClick={() => void schedule()}
          >
            {scheduling ? 'Scheduling…' : 'Remind me in 5 seconds'}
          </button>
        )}
      </div>
      <div role="status" aria-label="Reminder confirmation" className="reminder-confirmation">
        {confirmedDueAt && (
          <p>Scheduled for <time dateTime={confirmedDueAt.toISOString()}>{timeFormat.format(confirmedDueAt)}</time>.</p>
        )}
      </div>
      {!confirmedDueAt && pendingDueAt && (
        <p>Due at <time dateTime={pendingDueAt.toISOString()}>{timeFormat.format(pendingDueAt)}</time>.</p>
      )}
      {error && <p className="action-error" role="alert">{error}</p>}
    </section>
  );
}
