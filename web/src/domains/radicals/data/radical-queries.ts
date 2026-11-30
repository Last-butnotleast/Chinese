import { useEffect, useMemo, useState } from 'react';
import { useSpacetimeDB } from 'spacetimedb/react';
import { tables, type DbConnection, type EventContext } from '../../../module_bindings';
import type { Radicals as Radical } from '../../../module_bindings/types';

export type StudyOrder = 'meaning' | 'pinyin' | 'strokes';
export type { Radicals as Radical } from '../../../module_bindings/types';

const german = new Intl.Collator('de', { sensitivity: 'base' });
const pinyin = new Intl.Collator('zh-u-co-pinyin', { sensitivity: 'accent' });
const catalogTimeoutMs = 10_000;

type CatalogState = {
  rows: readonly Radical[];
  pending: boolean;
  error?: Error;
};

const pendingCatalog: CatalogState = { rows: [], pending: true };

function useRadicalCatalog() {
  const { getConnection } = useSpacetimeDB();
  const connection = getConnection() as DbConnection | null;
  const [catalog, setCatalog] = useState(pendingCatalog);

  useEffect(() => {
    setCatalog(pendingCatalog);
    const timeout = window.setTimeout(() => {
      setCatalog({
        rows: [],
        pending: false,
        error: new Error('Der Radikalkatalog antwortet nicht. Bitte versuche es erneut.'),
      });
    }, catalogTimeoutMs);
    if (!connection) return () => window.clearTimeout(timeout);

    const table = connection.db.radicals;
    let active = true;
    let applied = false;
    let lastEventId: string | undefined;

    function refreshRows() {
      setCatalog({ rows: [...table.iter()], pending: false });
    }

    function onRowChange({ event }: EventContext) {
      if (!applied || event.id === lastEventId) return;
      lastEventId = event.id;
      refreshRows();
    }

    const subscription = connection.subscriptionBuilder()
      .onApplied(() => {
        if (!active) return;
        window.clearTimeout(timeout);
        applied = true;
        refreshRows();
      })
      .onError(({ event }) => {
        if (!active) return;
        window.clearTimeout(timeout);
        applied = false;
        setCatalog({
          rows: [],
          pending: false,
          error: new Error('Der Radikalkatalog ist in der verbundenen Datenbank nicht verfügbar.', { cause: event }),
        });
      })
      .subscribe(tables.radicals);

    table.onInsert(onRowChange);
    table.onUpdate(onRowChange);
    table.onDelete(onRowChange);

    return () => {
      active = false;
      window.clearTimeout(timeout);
      table.removeOnInsert(onRowChange);
      table.removeOnUpdate(onRowChange);
      table.removeOnDelete(onRowChange);
      if (!subscription.isEnded()) subscription.unsubscribe();
    };
  }, [connection]);

  return catalog;
}

export function sortRadicals(radicals: readonly Radical[], order: StudyOrder) {
  return [...radicals].sort((left, right) => {
    const kangxiOrder = left.radicalIndex - right.radicalIndex;

    switch (order) {
      case 'meaning':
        return german.compare(left.meaning, right.meaning) || kangxiOrder;
      case 'pinyin':
        return pinyin.compare(left.pinyin, right.pinyin) || kangxiOrder;
      case 'strokes':
        return left.strokeCount - right.strokeCount || kangxiOrder;
    }
  });
}

export function useRadicals(order: StudyOrder) {
  const { rows, pending, error } = useRadicalCatalog();
  const radicals = useMemo(() => sortRadicals(rows, order), [rows, order]);

  return { radicals, pending, error };
}
