interface ImportMetaEnv {
  readonly VITE_SPACETIME_URL?: string;
  readonly VITE_SPACETIME_DB?: string;
  readonly VITE_AUTH_MODE?: 'dev' | 'keycloak';
  readonly VITE_KEYCLOAK_URL?: string;
  readonly VITE_KEYCLOAK_REALM?: string;
  readonly VITE_KEYCLOAK_CLIENT_ID?: string;
}
