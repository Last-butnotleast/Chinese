import { t, table } from 'spacetimedb/server';

export const issues = table(
  { name: 'issues' },
  {
    id: t.u64().primaryKey().autoInc(),
    projectId: t.string().index('btree'),
    title: t.string(),
    description: t.string(),
    status: t.string(),
  },
);

export const issueReminders = table(
  { name: 'issue_reminders' },
  {
    id: t.string().primaryKey(),
    requester: t.identity().index('btree'),
    issueId: t.u64(),
    scheduleId: t.u64(),
    dueAt: t.timestamp(),
    status: t.string(),
  },
);

export const issueReminderSchedules = table(
  { name: 'issue_reminder_schedules' },
  {
    scheduledId: t.u64().primaryKey().autoInc(),
    scheduledAt: t.scheduleAt(),
    reminderId: t.string(),
  },
);

export const demoReminderDelivered = table(
  { name: 'demo_reminder_delivered', public: true, event: true },
  { issueId: t.u64() },
);
