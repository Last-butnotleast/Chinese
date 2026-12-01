import { createRootRouteWithContext, createRoute, createRouter, Outlet } from '@tanstack/react-router';
import type { ConnectionRecovery } from '../../infrastructure/spacetime/runtime';
import { LearningPage } from '../routes/learn/LearningPage';
import { NumbersPage } from '../routes/numbers/NumbersPage';

const rootRoute = createRootRouteWithContext<{ connectionRecovery: ConnectionRecovery }>()({
  component: Outlet,
});

const learningRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LearningPage,
});

const numbersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/zahlen',
  component: NumbersPage,
});

export function createLearningRouter(connectionRecovery: ConnectionRecovery) {
  return createRouter({
    routeTree: rootRoute.addChildren([learningRoute, numbersRoute]),
    context: { connectionRecovery },
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createLearningRouter>;
  }
}
