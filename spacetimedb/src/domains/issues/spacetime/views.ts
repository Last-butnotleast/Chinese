import { t } from 'spacetimedb/server';
import { app } from '../../../schema';
import { visibleProjectIds } from '../../membership';

export const visibleIssues = app.view(
  { name: 'visible_issues', public: true },
  t.array(
    t.row('VisibleIssue', {
      id: t.u64().primaryKey(),
      projectId: t.string(),
      title: t.string(),
      description: t.string(),
      status: t.string(),
    }),
  ),
  (ctx) => {
    const rows = [];
    for (const projectId of visibleProjectIds(ctx)) {
      for (const issue of ctx.db.issues.projectId.filter(projectId)) {
        rows.push(issue);
      }
    }
    return rows;
  },
);

export const myIssueReminders = app.view(
  { name: 'my_issue_reminders', public: true },
  t.array(
    t.row('MyIssueReminder', {
      issueId: t.u64().primaryKey(),
      dueAt: t.timestamp(),
      status: t.string(),
    }),
  ),
  (ctx) => {
    const visibleProjects = new Set(visibleProjectIds(ctx));
    const rows = [];
    for (const reminder of ctx.db.issueReminders.requester.filter(ctx.sender)) {
      const issue = ctx.db.issues.id.find(reminder.issueId);
      if (issue && visibleProjects.has(issue.projectId)) {
        const { issueId, dueAt, status } = reminder;
        rows.push({ issueId, dueAt, status });
      }
    }
    return rows;
  },
);
