import { useState, type ReactNode } from 'react';
import { Dialog, type Dismissible } from '../../../shared/ui/Dialog';
import { getErrorMessage } from '../../../shared/ui/form-feedback';
import { useIssueActions } from '../data/issue-commands';
import type { Issue } from '../data/issue-queries';
import { IssueReminder } from './IssueReminder';
import { IssueStatusBadge } from './IssueStatusBadge';

type IssueDetailsProps = Dismissible & {
  issue: Issue;
  connected: boolean;
  demoReminderNotice?: ReactNode;
};

export function IssueDetailsDialog({ issue, connected, demoReminderNotice, onDismiss }: IssueDetailsProps) {
  const { closeIssue, reopenIssue } = useIssueActions();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const closed = issue.status === 'closed';

  async function updateStatus() {
    setPending(true);
    setError(undefined);
    try {
      const changeStatus = closed ? reopenIssue : closeIssue;
      await changeStatus({ issueId: issue.id });
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog title={issue.title} onDismiss={onDismiss}>
      <div className="issue-meta"><span className="issue-id">#{issue.id.toString()}</span><IssueStatusBadge status={issue.status} /></div>
      {issue.description && <p className="issue-description">{issue.description}</p>}
      <IssueReminder issueId={issue.id} open={!closed} connected={connected} />
      {demoReminderNotice}
      {error && <p className="action-error" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button type="button" className="button button-secondary" onClick={onDismiss}>Done</button>
        <button type="button" className="button button-primary" disabled={!connected || pending} onClick={() => void updateStatus()}>
          {pending ? 'Updating…' : closed ? 'Reopen issue' : 'Close issue'}
        </button>
      </div>
    </Dialog>
  );
}
