import { createRootRouteWithContext, createRoute, createRouter } from '@tanstack/react-router';
import type { AuthSession } from '../../infrastructure/auth/session';
import type { ConnectionRecovery } from '../../infrastructure/spacetime/runtime';
import { TrackerPage } from '../routes/tracker/TrackerPage';
import { parseTrackerSearch, trackerSearch } from '../routes/tracker/tracker-search';

const rootRoute = createRootRouteWithContext<{ session: AuthSession; connectionRecovery: ConnectionRecovery }>()({});

const trackerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: trackerSearch,
  component: TrackerPage,
});

export function createTrackerRouter(session: AuthSession, connectionRecovery: ConnectionRecovery) {
  return createRouter({
    routeTree: rootRoute.addChildren([trackerRoute]),
    context: { session, connectionRecovery },
    parseSearch: parseTrackerSearch,
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createTrackerRouter>;
  }
}
