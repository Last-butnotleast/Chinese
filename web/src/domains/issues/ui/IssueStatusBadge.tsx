export function IssueStatusBadge({ status }: { status: string }) {
  const closed = status === 'closed';
  return <span className={`status-badge${closed ? ' status-closed' : ''}`}>{closed ? 'Closed' : 'Open'}</span>;
}
