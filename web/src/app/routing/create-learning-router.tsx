import { createRootRouteWithContext, createRoute, createRouter, Link, Outlet } from '@tanstack/react-router';
import type { ConnectionRecovery } from '../../infrastructure/spacetime/runtime';
import { LearningPage } from '../routes/learn/LearningPage';
import { NumbersPage } from '../routes/numbers/NumbersPage';

function LearningLayout() {
  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <span className="brand">
            <span className="brand-mark" lang="zh-Hans" aria-hidden="true">中</span>
            Chinesisch
          </span>
          <nav className="lesson-nav" aria-label="Lektionen">
            <Link to="/" className="lesson-link" activeOptions={{ exact: true }}>Radikale</Link>
            <Link to="/zahlen" className="lesson-link" activeOptions={{ exact: true }}>Zahlen</Link>
          </nav>
        </div>
      </header>
      <Outlet />
    </>
  );
}

const rootRoute = createRootRouteWithContext<{ connectionRecovery: ConnectionRecovery }>()({
  component: LearningLayout,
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
