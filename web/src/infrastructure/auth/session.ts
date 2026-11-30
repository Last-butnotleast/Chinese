export interface AuthSession {
  mode: 'dev' | 'keycloak';
  token?: string;
  refreshToken?: () => Promise<string>;
  displayName?: string;
  logout?: () => Promise<void>;
}

const returnLocationKey = 'spacetime-keycloak-return-location';

export async function createAuthSession(): Promise<AuthSession> {
  const mode = import.meta.env.VITE_AUTH_MODE ?? 'dev';
  if (mode === 'dev') {
    return { mode };
  }
  if (mode !== 'keycloak') {
    throw new Error('VITE_AUTH_MODE must be dev or keycloak.');
  }

  const { VITE_KEYCLOAK_URL: url, VITE_KEYCLOAK_REALM: realm, VITE_KEYCLOAK_CLIENT_ID: clientId } =
    import.meta.env;
  if (!url || !realm || !clientId) {
    throw new Error('Set VITE_KEYCLOAK_URL, VITE_KEYCLOAK_REALM, and VITE_KEYCLOAK_CLIENT_ID.');
  }

  const { default: Keycloak } = await import('keycloak-js');
  const keycloak = new Keycloak({ url, realm, clientId });
  const { origin, pathname, search, hash } = window.location;
  const redirectUri = new URL('/', origin).href;
  const isOidcCallback = [search, hash.slice(1)].some((part) => {
    const params = new URLSearchParams(part);
    return params.has('state') && (params.has('code') || params.has('error'));
  });
  if (!isOidcCallback) {
    window.sessionStorage.setItem(returnLocationKey, pathname + search + hash);
  }

  const authenticated = await keycloak.init({
    onLoad: 'login-required',
    flow: 'standard',
    pkceMethod: 'S256',
    redirectUri,
  });
  if (!authenticated || !keycloak.idToken) {
    throw new Error('Keycloak did not return an ID token.');
  }

  const returnLocation = window.sessionStorage.getItem(returnLocationKey);
  window.sessionStorage.removeItem(returnLocationKey);
  if (returnLocation?.startsWith('/') && !returnLocation.startsWith('//')) {
    const destination = new URL(returnLocation, origin);
    if (destination.origin === origin) {
      window.history.replaceState(window.history.state, '', destination);
    }
  }

  const displayName = keycloak.idTokenParsed?.name ?? keycloak.idTokenParsed?.preferred_username;
  return {
    mode,
    token: keycloak.idToken,
    ...(typeof displayName === 'string' ? { displayName } : {}),
    async refreshToken() {
      // Force renewal of the ID token, even if the access token remains valid.
      await keycloak.updateToken(-1);
      if (!keycloak.idToken) {
        throw new Error('Keycloak did not renew the ID token.');
      }
      return keycloak.idToken;
    },
    logout: () => keycloak.logout({ redirectUri }),
  };
}
