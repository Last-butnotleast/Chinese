import { createStore } from '@xstate/store-react';

type Panel =
  | { kind: 'none' }
  | { kind: 'new-project' }
  | { kind: 'new-issue' }
  | { kind: 'issue'; issueId: bigint };

type PanelContext = { panel: Panel };

export const trackerPanel = createStore({
  context: { panel: { kind: 'none' } } as PanelContext,
  on: {
    open: (_context, event: { panel: Exclude<Panel, { kind: 'none' }> }): PanelContext => ({
      panel: event.panel,
    }),
    dismiss: (): PanelContext => ({ panel: { kind: 'none' } }),
  },
});
