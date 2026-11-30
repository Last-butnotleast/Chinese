import { SenderError, t } from 'spacetimedb/server';
import { app, type AppReducerCtx } from '../../../schema';
import { canAccessProject, requireAllowedCaller } from '../../membership';
import { isDemoProject } from '../../projects/domain/project';
import { reminderOutcome } from '../domain/reminder';
import { issueReminderSchedules } from './tables';
import {
  nextIssueStatus,
  validateIssue,
  type IssueStatus,
} from '../domain/issue';

export const createIssue = app.reducer(
  { projectId: t.string(), title: t.string(), description: t.string() },
  (ctx, { projectId, title, description }) => {
    requireAllowedCaller(ctx);

    if (
      !canAccessProject(ctx, projectId) ||
      !ctx.db.projects.id.find(projectId)
    ) {
      throw new SenderError('Project unavailable.');
    }

    const issue = validateIssue(title, description);
    if (!issue.valid) {
      throw new SenderError(issue.message);
    }

    ctx.db.issues.insert({
      id: 0n,
      projectId,
      status: 'open',
      ...issue.value,
    });
  },
);

function changeIssueStatus(
  ctx: AppReducerCtx,
  issueId: bigint,
  status: IssueStatus,
) {
  requireAllowedCaller(ctx);

  const issue = ctx.db.issues.id.find(issueId);
  if (!issue || !canAccessProject(ctx, issue.projectId)) {
    throw new SenderError('Issue unavailable.');
  }

  const nextStatus = nextIssueStatus(issue.status, status);
  if (nextStatus !== undefined) {
    ctx.db.issues.id.update({ ...issue, status: nextStatus });
  }
}

export const closeIssue = app.reducer(
  { issueId: t.u64() },
  (ctx, { issueId }) => {
    changeIssueStatus(ctx, issueId, 'closed');
  },
);

export const reopenIssue = app.reducer(
  { issueId: t.u64() },
  (ctx, { issueId }) => {
    changeIssueStatus(ctx, issueId, 'open');
  },
);

export const deliverIssueReminder = app.reducer(
  { onSchedule: issueReminderSchedules },
  { arg: issueReminderSchedules.rowType },
  (ctx, { arg }) => {
    if (!ctx.senderAuth.isInternal) {
      throw new SenderError('Only the scheduler can deliver issue reminders.');
    }

    const reminder = ctx.db.issueReminders.id.find(arg.reminderId);
    if (
      reminder?.status !== 'scheduled' ||
      reminder.scheduleId !== arg.scheduledId
    ) {
      return;
    }

    const issue = ctx.db.issues.id.find(reminder.issueId);
    const hasAccess =
      issue !== null &&
      canAccessProject(ctx, issue.projectId, reminder.requester);
    const status = reminderOutcome(issue?.status, hasAccess);

    ctx.db.issueReminders.id.update({ ...reminder, status });
    // The global event carries no requester or private project data.
    if (status === 'delivered' && issue && isDemoProject(issue.projectId)) {
      ctx.db.demoReminderDelivered.insert({ issueId: issue.id });
    }
  },
);
