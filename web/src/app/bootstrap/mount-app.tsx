import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { SpacetimeDBProvider } from 'spacetimedb/tanstack';
import { createTrackerRouter } from '../routing/create-tracker-router';
import { createAuthSession } from '../../infrastructure/auth/session';
import { createSpacetimeRuntime } from '../../infrastructure/spacetime/runtime';
import '../styles.css';

export async function mountApp(container: HTMLElement) {
  const root = createRoot(container);

  root.render(
    <main className="startup">
      <p role="status">Starting Issue Tracker…</p>
    </main>,
  );

  try {
    const session = await createAuthSession();
    const { connectionBuilder, queryClient, connectionRecovery } = createSpacetimeRuntime(session);
    const router = createTrackerRouter(session, connectionRecovery);

    root.render(
      <StrictMode>
        <SpacetimeDBProvider connectionBuilder={connectionBuilder}>
          <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
          </QueryClientProvider>
        </SpacetimeDBProvider>
      </StrictMode>,
    );
  } catch (error) {
    root.render(
      <main className="startup">
        <section className="startup-card">
          <h1>Issue Tracker could not start</h1>
          <p role="alert">{error instanceof Error ? error.message : 'Session initialization failed.'}</p>
          <button type="button" className="button button-primary" onClick={() => window.location.reload()}>
            Retry
          </button>
        </section>
      </main>,
    );
  }
}
