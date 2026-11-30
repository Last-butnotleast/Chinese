import { createStore } from '@xstate/store-react';
import type { StudyOrder } from '../../../domains/radicals';

type LearningState = {
  order: StudyOrder;
  index: number;
  revealed: boolean;
  sessionOpen: boolean;
};

export function createLearningStore() {
  return createStore({
    context: { order: 'strokes', index: 0, revealed: false, sessionOpen: false } as LearningState,
    on: {
      chooseOrder: (context, event: { order: StudyOrder }): LearningState => ({
        ...context,
        order: event.order,
        index: 0,
        revealed: false,
      }),
      openSession: (context) => ({ ...context, sessionOpen: true }),
      closeSession: (context) => ({ ...context, sessionOpen: false }),
      setAnswer: (context, event: { revealed: boolean }) => ({ ...context, revealed: event.revealed }),
      next: (context, event: { total: number }) => ({
        ...context,
        index: Math.min(context.index + 1, event.total),
        revealed: false,
      }),
      previous: (context) => ({
        ...context,
        index: Math.max(context.index - 1, 0),
        revealed: false,
      }),
      restart: (context) => ({ ...context, index: 0, revealed: false }),
    },
  });
}
