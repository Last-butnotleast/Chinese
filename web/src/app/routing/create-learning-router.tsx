import { createRootRouteWithContext, createRoute, createRouter, lazyRouteComponent, Outlet } from '@tanstack/react-router';
import { PassiveListeningProvider } from '../../domains/chengyu';
import type { ConnectionRecovery } from '../../infrastructure/spacetime/runtime';
import { ChengyuPage } from '../routes/chengyu/ChengyuPage';
import { LearningPage } from '../routes/learn/LearningPage';
import { NumbersPage } from '../routes/numbers/NumbersPage';

function LearningRoot() {
  return (
    <PassiveListeningProvider>
      <Outlet />
    </PassiveListeningProvider>
  );
}

const rootRoute = createRootRouteWithContext<{ connectionRecovery: ConnectionRecovery }>()({
  component: LearningRoot,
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

const chengyuRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/chengyu',
  component: ChengyuPage,
});

const decodingLabRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/experimente/dekodierung',
  component: lazyRouteComponent(() => import('../routes/chengyu/DecodingLabPage'), 'DecodingLabPage'),
});

export function createLearningRouter(connectionRecovery: ConnectionRecovery) {
  return createRouter({
    routeTree: rootRoute.addChildren([learningRoute, numbersRoute, chengyuRoute, decodingLabRoute]),
    context: { connectionRecovery },
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createLearningRouter>;
  }
}
