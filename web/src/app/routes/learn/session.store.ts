import { createStore } from '@xstate/store-react';
import type { Radical, StudyOrder } from '../../../domains/radicals';

export type SessionMode = 'all' | 'range' | 'random';

export type SessionConfiguration = {
  order: StudyOrder;
  mode: SessionMode;
  from: number;
  to: number;
  count: number | null;
};

export type SessionResult = {
  correct: boolean;
};

export type SessionState = {
  phase: 'setup' | 'answering' | 'feedback' | 'finished';
  configuration: SessionConfiguration;
  deck: readonly Radical[];
  index: number;
  answer: string;
  results: readonly SessionResult[];
};

const meaningAliases: Partial<Record<number, readonly string[]>> = {
  14: ['Bedeckung'],
  80: ['nicht'],
  161: ['Morgen'],
};

function isPosition(value: number | null, catalogSize: number): value is number {
  return value !== null && Number.isInteger(value) && value >= 1 && value <= catalogSize;
}

export function sessionSize({ mode, from, to, count }: SessionConfiguration, catalogSize: number) {
  switch (mode) {
    case 'all':
      return catalogSize;
    case 'range':
      return isPosition(from, catalogSize) && isPosition(to, catalogSize) && from <= to
        ? to - from + 1
        : 0;
    case 'random':
      return isPosition(count, catalogSize) ? count : 0;
  }
}

function createDeck(radicals: readonly Radical[], configuration: SessionConfiguration) {
  const size = sessionSize(configuration, radicals.length);
  if (size === 0) return [];

  if (configuration.mode === 'all') return [...radicals];
  if (configuration.mode === 'range') return radicals.slice(configuration.from - 1, configuration.to);

  const deck: Radical[] = [];
  for (const [index, radical] of radicals.entries()) {
    const needed = size - deck.length;
    if (needed === 0) break;

    // Sample without replacement while retaining the selected sort order.
    const remaining = radicals.length - index;
    if (Math.random() * remaining < needed) deck.push(radical);
  }
  return deck;
}

function normalizeAnswer(answer: string) {
  return answer.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('de');
}

export function sessionProgress(results: readonly SessionResult[]) {
  const correct = results.filter((result) => result.correct).length;
  return { answered: results.length, correct, wrong: results.length - correct };
}

export function createSessionStore(initialOrder: StudyOrder, catalogSize: number) {
  const initialState: SessionState = {
    phase: 'setup',
    configuration: {
      order: initialOrder,
      mode: 'all',
      from: 1,
      to: Math.max(1, catalogSize),
      count: Math.min(20, catalogSize) || null,
    },
    deck: [],
    index: 0,
    answer: '',
    results: [],
  };

  return createStore({
    context: initialState,
    on: {
      chooseOrder: (context, event: { order: StudyOrder }) => context.phase === 'setup'
        ? { ...context, configuration: { ...context.configuration, order: event.order } }
        : context,
      chooseMode: (context, event: { mode: SessionMode }) => context.phase === 'setup'
        ? { ...context, configuration: { ...context.configuration, mode: event.mode } }
        : context,
      setRange: (context, { from, to }: { from: number; to: number }) => context.phase === 'setup'
        ? { ...context, configuration: { ...context.configuration, from, to } }
        : context,
      setCount: (context, event: { count: number | null }) => context.phase === 'setup'
        ? { ...context, configuration: { ...context.configuration, count: event.count } }
        : context,
      start: (context, { radicals }: { radicals: readonly Radical[] }): SessionState => {
        if (context.phase !== 'setup') return context;
        const deck = createDeck(radicals, context.configuration);
        return deck.length > 0 ? { ...context, phase: 'answering', deck } : context;
      },
      setAnswer: (context, event: { answer: string }) => context.phase === 'answering'
        ? { ...context, answer: event.answer }
        : context,
      submitAnswer: (context): SessionState => {
        if (context.phase !== 'answering') return context;
        const radical = context.deck[context.index];
        const answer = normalizeAnswer(context.answer);
        if (!answer || !radical) return context;

        const meanings = [radical.meaning, ...(meaningAliases[radical.radicalIndex] ?? [])];
        const correct = meanings.some((meaning) => normalizeAnswer(meaning) === answer);
        return {
          ...context,
          phase: 'feedback',
          results: [...context.results, { correct }],
        };
      },
      next: (context): SessionState => {
        if (context.phase !== 'feedback') return context;
        const index = context.index + 1;
        if (index === context.deck.length) return { ...context, phase: 'finished' };
        return { ...context, phase: 'answering', index, answer: '' };
      },
      configure: (context) => ({ ...initialState, configuration: context.configuration }),
    },
  });
}
