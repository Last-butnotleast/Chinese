const reminderDelayMicros = 5_000_000n;

export function issueReminderKey(issueId: bigint, requester: string) {
  return `${issueId}:${requester}`;
}

export function reminderDueAtMicros(nowMicros: bigint) {
  return nowMicros + reminderDelayMicros;
}

export function reminderOutcome(
  issueStatus: string | undefined,
  hasAccess: boolean,
) {
  return issueStatus === 'open' && hasAccess ? 'delivered' : 'cancelled';
}
