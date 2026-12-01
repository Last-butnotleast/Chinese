import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import type { AuthRuntime, AuthSnapshot } from './runtime';

type AuthContextValue = {
  runtime: AuthRuntime;
  snapshot: AuthSnapshot;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ runtime, children }: { runtime: AuthRuntime; children: ReactNode }) {
  const subscribe = useCallback((listener: () => void) => runtime.subscribe(listener), [runtime]);
  const getSnapshot = useCallback(() => runtime.getSnapshot(), [runtime]);
  const snapshot = useSyncExternalStore(subscribe, getSnapshot);
  const value = useMemo(() => ({ runtime, snapshot }), [runtime, snapshot]);

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth requires AuthProvider.');
  return auth;
}
