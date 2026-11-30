import { Button } from '@ui-sdk/react/button';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { SpacetimeDBProvider } from 'spacetimedb/react';
import { createLearningRouter } from '../routing/create-learning-router';
import { createSpacetimeRuntime } from '../../infrastructure/spacetime/runtime';
import '../styles.css';

export function mountApp(container: HTMLElement) {
  const root = createRoot(container);

  try {
    const { connectionBuilder, connectionRecovery } = createSpacetimeRuntime();
    const router = createLearningRouter(connectionRecovery);

    root.render(
      <StrictMode>
        <SpacetimeDBProvider connectionBuilder={connectionBuilder}>
          <RouterProvider router={router} />
        </SpacetimeDBProvider>
      </StrictMode>,
    );
  } catch (error) {
    root.render(
      <main className="startup">
        <section className="startup-card">
          <h1>Die App konnte nicht gestartet werden</h1>
          <p role="alert">{error instanceof Error ? error.message : 'Die Verbindung konnte nicht vorbereitet werden.'}</p>
          <Button className="button button-accent" onClick={() => window.location.reload()}>
            Erneut versuchen
          </Button>
        </section>
      </main>,
    );
  }
}
