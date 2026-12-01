import { Button } from '@ui-sdk/react/button';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { SpacetimeDBProvider } from 'spacetimedb/react';
import { AuthProvider } from '../../infrastructure/auth/AuthProvider';
import { createAuthRuntime, isAuthCallback } from '../../infrastructure/auth/runtime';
import { createLearningRouter } from '../routing/create-learning-router';
import { createSpacetimeRuntime } from '../../infrastructure/spacetime/runtime';
import '../styles.css';

export async function mountApp(container: HTMLElement) {
  const root = createRoot(container);

  try {
    const callback = isAuthCallback();
    const auth = createAuthRuntime();
    const initialization = auth.initialize();
    // Keycloak may update the URL while processing a login or logout callback.
    if (callback) await initialization;

    const { connectionBuilder, connectionRecovery } = createSpacetimeRuntime();
    const router = createLearningRouter(connectionRecovery);

    root.render(
      <StrictMode>
        <AuthProvider runtime={auth}>
          <SpacetimeDBProvider connectionBuilder={connectionBuilder}>
            <RouterProvider router={router} />
          </SpacetimeDBProvider>
        </AuthProvider>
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
