import { ScheduleAt, Timestamp } from 'spacetimedb';
import { SenderError, t } from 'spacetimedb/server';
import { app } from '../../../schema';
import { canAccessProject, requireAllowedCaller } from '../../membership';
import { issueReminderKey, reminderDueAtMicros } from '../domain/reminder';

export const scheduleIssueReminder = app.procedure(
  { issueId: t.u64() },
  t.timestamp(),
  (ctx, { issueId }) =>
    ctx.withTx((tx) => {
      requireAllowedCaller(tx);

      const issue = tx.db.issues.id.find(issueId);
      if (!issue || !canAccessProject(tx, issue.projectId)) {
        throw new SenderError('Issue unavailable.');
      }

      const id = issueReminderKey(issueId, tx.sender.toHexString());
      const existing = tx.db.issueReminders.id.find(id);
      if (existing?.status === 'scheduled') {
        return existing.dueAt;
      }

      if (issue.status !== 'open') {
        throw new SenderError(
          'Only open issues can be scheduled for a reminder.',
        );
      }

      const dueMicros = reminderDueAtMicros(tx.timestamp.microsSinceUnixEpoch);
      const dueAt = new Timestamp(dueMicros);
      const schedule = tx.db.issueReminderSchedules.insert({
        scheduledId: 0n,
        scheduledAt: ScheduleAt.time(dueMicros),
        reminderId: id,
      });
      const reminder = {
        id,
        requester: tx.sender,
        issueId,
        scheduleId: schedule.scheduledId,
        dueAt,
        status: 'scheduled',
      };
      if (existing) {
        tx.db.issueReminders.id.update(reminder);
      } else {
        tx.db.issueReminders.insert(reminder);
      }

      return dueAt;
    }),
);
