import { createStore } from '@xstate/store-react';

export type SessionMode = 'all' | 'range' | 'random';

export type SessionScope = {
  mode: SessionMode;
  from: number;
  to: number;
  count: number | null;
};

type SessionConfiguration<Order> = SessionScope & {
  order: Order | null;
};

export type SessionResult = {
  correct: boolean;
};

type SessionState<Card, Order> = {
  phase: 'setup' | 'answering' | 'feedback' | 'finished';
  configuration: SessionConfiguration<Order>;
  deck: readonly Card[];
  index: number;
  answer: string;
  results: readonly SessionResult[];
};

function isPosition(value: number | null, catalogSize: number): value is number {
  return value !== null && Number.isInteger(value) && value >= 1 && value <= catalogSize;
}

export function sessionSize({ mode, from, to, count }: SessionScope, catalogSize: number) {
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

function createDeck<Card>(cards: readonly Card[], scope: SessionScope) {
  const size = sessionSize(scope, cards.length);
  if (size === 0) return [];

  if (scope.mode === 'all') return [...cards];
  if (scope.mode === 'range') return cards.slice(scope.from - 1, scope.to);

  const deck: Card[] = [];
  for (const [index, card] of cards.entries()) {
    const needed = size - deck.length;
    if (needed === 0) break;

    // Sample without replacement while retaining the selected sort order.
    const remaining = cards.length - index;
    if (Math.random() * remaining < needed) deck.push(card);
  }
  return deck;
}

export function sessionProgress(results: readonly SessionResult[]) {
  const correct = results.filter((result) => result.correct).length;
  return { answered: results.length, correct, wrong: results.length - correct };
}

export function createSessionStore<Card, Order>(
  initialOrder: Order | null,
  catalogSize: number,
  acceptsAnswer: (card: Card, answer: string) => boolean,
) {
  const initialState: SessionState<Card, Order> = {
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
      chooseOrder: (context, event: { order: Order }) => context.phase === 'setup'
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
      start: (context, { cards }: { cards: readonly Card[] }): SessionState<Card, Order> => {
        if (context.phase !== 'setup') return context;
        const deck = createDeck(cards, context.configuration);
        return deck.length > 0 ? { ...context, phase: 'answering', deck } : context;
      },
      setAnswer: (context, event: { answer: string }) => context.phase === 'answering'
        ? { ...context, answer: event.answer }
        : context,
      submitAnswer: (context): SessionState<Card, Order> => {
        if (context.phase !== 'answering') return context;
        const card = context.deck[context.index];
        const answer = context.answer.trim();
        if (!answer || card === undefined) return context;

        const correct = acceptsAnswer(card, answer);
        return {
          ...context,
          phase: 'feedback',
          results: [...context.results, { correct }],
        };
      },
      next: (context): SessionState<Card, Order> => {
        if (context.phase !== 'feedback') return context;
        const index = context.index + 1;
        if (index === context.deck.length) return { ...context, phase: 'finished' };
        return { ...context, phase: 'answering', index, answer: '' };
      },
      configure: (context) => ({ ...initialState, configuration: context.configuration }),
    },
  });
}
