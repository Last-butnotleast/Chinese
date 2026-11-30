import { useSpacetimeDBQuery } from 'spacetimedb/tanstack';
import { tables } from '../../../module_bindings/index';

export function useProjectIssues(projectId: string | undefined) {
  return useSpacetimeDBQuery(
    projectId ? tables.visibleIssues.where(issue => issue.projectId.eq(projectId)) : 'skip',
  );
}

export type Issue = ReturnType<typeof useProjectIssues>[0][number];

export function useIssueReminder(issueId: bigint) {
  return useSpacetimeDBQuery(tables.myIssueReminders.where(reminder => reminder.issueId.eq(issueId)));
}
