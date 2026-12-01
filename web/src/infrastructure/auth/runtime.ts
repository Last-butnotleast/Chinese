import Keycloak, { type KeycloakInitOptions } from 'keycloak-js';

export type AuthSnapshot = {
  status: 'disabled' | 'checking' | 'guest' | 'authenticated' | 'unavailable';
  username?: string;
};

export type AuthRuntime = {
  getSnapshot: () => AuthSnapshot;
  subscribe: (listener: () => void) => () => void;
  initialize: () => Promise<void>;
  login: () => Promise<void>;
  logout: () => Promise<void>;
};

const returnKey = 'chinese:auth:return';
const initializationTimeout = 6_000;

function appUrl(path = '') {
  const { origin } = window.location;
  const basePath = new URL(import.meta.env.BASE_URL, origin).pathname;
  return new URL(path, new URL(basePath, origin));
}

export function isAuthCallback() {
  return window.location.pathname === appUrl('auth/callback').pathname;
}

function rememberLesson() {
  try {
    const { pathname, search, hash } = window.location;
    window.sessionStorage.setItem(returnKey, `${pathname}${search}${hash}`);
  } catch {
    // Login is also available when session storage is disabled.
  }
}

function takeRememberedLesson() {
  try {
    const path = window.sessionStorage.getItem(returnKey);
    window.sessionStorage.removeItem(returnKey);
    if (!path?.startsWith('/') || path.startsWith('//')) return undefined;

    const target = new URL(path, window.location.origin);
    if (
      target.origin === window.location.origin &&
      target.pathname.startsWith(appUrl().pathname) &&
      target.pathname !== appUrl('auth/callback').pathname &&
      target.pathname !== appUrl('silent-check-sso.html').pathname
    ) return target.href;
  } catch {
    // Invalid or unavailable storage falls back to the start page.
  }
  return undefined;
}

async function initializeAdapter(adapter: Keycloak, callback: boolean) {
  const options: KeycloakInitOptions = {
    flow: 'standard',
    pkceMethod: 'S256',
    checkLoginIframe: false,
    messageReceiveTimeout: 2_500,
  };
  if (!callback) {
    options.onLoad = 'check-sso';
    options.silentCheckSsoRedirectUri = appUrl('silent-check-sso.html').href;
    options.silentCheckSsoFallback = false;
  }

  let deadline: number | undefined;
  const timeout = new Promise<never>((_, reject) => {
    deadline = window.setTimeout(() => reject(new Error('Keycloak initialization timed out.')), initializationTimeout);
  });
  try {
    await Promise.race([adapter.init(options), timeout]);
  } finally {
    window.clearTimeout(deadline);
  }
}

export function createAuthRuntime(): AuthRuntime {
  const url = import.meta.env.VITE_KEYCLOAK_URL?.trim();
  const realm = import.meta.env.VITE_KEYCLOAK_REALM?.trim();
  const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID?.trim();
  let snapshot: AuthSnapshot = {
    status: url && realm && clientId ? 'checking' : url || realm || clientId ? 'unavailable' : 'disabled',
  };
  const listeners = new Set<() => void>();
  let adapter: Keycloak | undefined;
  let initialization: Promise<void> | undefined;
  let refresh: Promise<void> | undefined;
  let navigation: Promise<void> | undefined;

  function publish(status: AuthSnapshot['status'], username?: string) {
    if (status === snapshot.status && username === snapshot.username) return;
    snapshot = username ? { status, username } : { status };
    listeners.forEach((listener) => listener());
  }

  function publishSession(client: Keycloak) {
    const displayName: unknown = client.idTokenParsed?.display_name;
    const username = typeof displayName === 'string' ? displayName.trim() || undefined : undefined;
    if (client.authenticated) publish('authenticated', username);
    else publish('guest');
  }

  function refreshSession() {
    if (refresh) return refresh;
    const client = adapter;
    if (!client?.refreshToken || navigation) return Promise.resolve();

    refresh = client.updateToken(30).then(
      () => publishSession(client),
      () => publish(client.refreshToken ? 'unavailable' : 'guest'),
    ).finally(() => { refresh = undefined; });
    return refresh;
  }

  function refreshVisibleSession() {
    if (document.visibilityState === 'visible') void refreshSession();
  }

  function initialize() {
    if (initialization) return initialization;
    if (adapter) return snapshot.status === 'unavailable' ? refreshSession() : Promise.resolve();

    const callback = isAuthCallback();
    function finishCallback() {
      if (callback) window.history.replaceState(window.history.state, '', takeRememberedLesson() ?? appUrl().href);
    }
    if (!url || !realm || !clientId) {
      finishCallback();
      return Promise.resolve();
    }

    publish('checking');
    initialization = (async () => {
      try {
        const client = new Keycloak({ url, realm, clientId });
        client.onAuthLogout = () => { if (adapter === client) publish('guest'); };
        client.onTokenExpired = () => { if (adapter === client) void refreshSession(); };
        await initializeAdapter(client, callback);
        adapter = client;
        publishSession(client);
        if (client.refreshToken && client.isTokenExpired()) void refreshSession();
      } catch {
        publish('unavailable');
      } finally {
        finishCallback();
      }
    })().finally(() => { initialization = undefined; });
    return initialization;
  }

  function navigate(action: 'login' | 'logout') {
    if (navigation) return navigation;
    navigation = (async () => {
      const error = action === 'login' ? 'Die Anmeldung konnte nicht geöffnet werden.' : 'Die Abmeldung konnte nicht gestartet werden.';
      await initialize();
      if (!adapter) throw new Error(error);
      if (action === 'logout' && !adapter.authenticated) return;
      rememberLesson();
      try {
        await adapter[action]({ redirectUri: appUrl('auth/callback').href });
      } catch {
        takeRememberedLesson();
        throw new Error(error);
      }
    })().finally(() => { navigation = undefined; });
    return navigation;
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      if (!listeners.size) document.addEventListener('visibilitychange', refreshVisibleSession);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) document.removeEventListener('visibilitychange', refreshVisibleSession);
      };
    },
    initialize,
    login: () => navigate('login'),
    logout: () => navigate('logout'),
  };
}
