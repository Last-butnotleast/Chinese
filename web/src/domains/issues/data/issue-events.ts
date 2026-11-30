import { useEffect, useState } from 'react';
import { useSpacetimeDB } from 'spacetimedb/tanstack';
import { tables, type DbConnection } from '../../../module_bindings/index';

export function useDemoReminderDelivery(enabled: boolean) {
  const connection = useSpacetimeDB().getConnection() as DbConnection | null;
  const [deliveredIssueId, setDeliveredIssueId] = useState<bigint>();

  useEffect(() => {
    if (!enabled || !connection) return;

    let hideNotice: number | undefined;
    const events = connection.db.demoReminderDelivered;
    const onDelivery: Parameters<typeof events.onInsert>[0] = (_context, event) => {
      setDeliveredIssueId(event.issueId);
      window.clearTimeout(hideNotice);
      hideNotice = window.setTimeout(() => setDeliveredIssueId(undefined), 6_000);
    };

    events.onInsert(onDelivery);
    const subscription = connection.subscriptionBuilder().subscribe(tables.demoReminderDelivered);

    return () => {
      events.removeOnInsert(onDelivery);
      subscription.unsubscribe();
      window.clearTimeout(hideNotice);
      setDeliveredIssueId(undefined);
    };
  }, [connection, enabled]);

  return enabled ? deliveredIssueId : undefined;
}
