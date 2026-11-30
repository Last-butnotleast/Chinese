# Local Keycloak profile

The default development command uses a SpacetimeDB-issued identity. The optional Keycloak profile uses a separate local database and development data directory so you can switch between the two setups.

## Start the profile

Stop the regular dev process if it is using ports 3001 or 5174. From the project root, start Keycloak and wait for the realm to finish importing.

```sh
docker compose --profile keycloak up -d
curl --fail --silent --show-error --retry 20 --retry-all-errors --retry-delay 2 \
  http://127.0.0.1:8080/realms/spacetime-starter/.well-known/openid-configuration \
  --output /dev/null
```

Start the application with the browser and module settings together.

```sh
SPACETIME_DATABASE=chinese-keycloak \
SPACETIME_DATA_DIR=.spacetime/keycloak \
AUTH_ISSUER=http://127.0.0.1:8080/realms/spacetime-starter \
AUTH_AUDIENCE=spacetime-web \
VITE_AUTH_MODE=keycloak \
VITE_KEYCLOAK_URL=http://127.0.0.1:8080 \
VITE_KEYCLOAK_REALM=spacetime-starter \
VITE_KEYCLOAK_CLIENT_ID=spacetime-web \
npm run dev
```

Open [the local app](http://127.0.0.1:5174/) using the exact `127.0.0.1` origin registered for the client. Keycloak prompts for one of these development-only accounts.

| Username | Password |
| --- | --- |
| `alice` | `alice-dev-only` |
| `bob` | `bob-dev-only` |

Use two browser profiles or private browser contexts to sign in as both users at once. To stop Keycloak, run `docker compose --profile keycloak down` from the project root.

## How the profile works

The SPA uses an OIDC public client with Authorization Code and PKCE S256. The browser returns to the registered root URL after sign-in and restores the original project and filters before the router starts. The JavaScript adapter holds credentials in memory and supplies the ID token to the SpacetimeDB connection. The SDK can ask the adapter to refresh the ID token during reconnect. SpacetimeDB verifies the signature and expiry, and the module checks the exact issuer and allowed audience. The module uses its domain membership data to authorize access to project data.

The Compose profile binds Keycloak to loopback and contains demo credentials for local development. For a deployment, use a separately configured HTTPS realm with exact application redirect URLs and web origins. The SpacetimeDB host needs to be able to reach the realm's discovery and signing-key endpoints. Configure the module and browser with the issuer your realm actually publishes. Changing the issuer creates a different SpacetimeDB identity for the same Keycloak account.

[Keycloak JavaScript adapter](https://www.keycloak.org/securing-apps/javascript-adapter) · [SpacetimeDB authentication](https://spacetimedb.com/docs/core-concepts/authentication/) · [Module environment settings](https://spacetimedb.com/docs/databases/environment-variables/)
