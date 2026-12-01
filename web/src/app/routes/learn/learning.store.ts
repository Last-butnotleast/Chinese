import { createStore } from '@xstate/store-react';
import type { StudyOrder } from '../../../domains/radicals';

type LearningState = {
  order: StudyOrder;
  index: number;
  sessionOpen: boolean;
};

export function createLearningStore() {
  return createStore({
    context: { order: 'strokes', index: 0, sessionOpen: false } as LearningState,
    on: {
      chooseOrder: (context, event: { order: StudyOrder }): LearningState => ({
        ...context,
        order: event.order,
        index: 0,
      }),
      openSession: (context) => ({ ...context, sessionOpen: true }),
      closeSession: (context) => ({ ...context, sessionOpen: false }),
      selectCard: (context, event: { index: number; total: number }) => ({
        ...context,
        index: Math.max(0, Math.min(event.index, event.total - 1)),
      }),
      next: (context, event: { total: number }) => ({
        ...context,
        index: Math.min(context.index + 1, event.total),
      }),
      previous: (context) => ({
        ...context,
        index: Math.max(context.index - 1, 0),
      }),
      restart: (context) => ({ ...context, index: 0 }),
    },
  });
}
