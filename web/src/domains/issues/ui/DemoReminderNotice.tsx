export function DemoReminderNotice({ issueId }: { issueId: bigint | undefined }) {
  return (
    <div role="status" aria-label={issueId === undefined ? undefined : 'Demo reminder event'}>
      {issueId !== undefined && (
        <p className="demo-reminder-notice">Demo reminder delivered for issue #{issueId.toString()}.</p>
      )}
    </div>
  );
}
