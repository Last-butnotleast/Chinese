import { createRootRouteWithContext, createRoute, createRouter } from '@tanstack/react-router';
import type { ConnectionRecovery } from '../../infrastructure/spacetime/runtime';
import { LearningPage } from '../routes/learn/LearningPage';

const rootRoute = createRootRouteWithContext<{ connectionRecovery: ConnectionRecovery }>()({});

const learningRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LearningPage,
});

export function createLearningRouter(connectionRecovery: ConnectionRecovery) {
  return createRouter({
    routeTree: rootRoute.addChildren([learningRoute]),
    context: { connectionRecovery },
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createLearningRouter>;
  }
}
