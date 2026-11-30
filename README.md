# Chinese

A small live issue tracker for trying a TypeScript full-stack setup built around SpacetimeDB. Open the demo board in two browser windows and close an issue in one. The other updates through a live subscription.

## Run it

Use a supported [Node.js LTS release](https://nodejs.org/) (22.23.4+ or 24.22.1+) and [SpacetimeDB CLI](https://spacetimedb.com/install) 2.16.3. The CLI must match the SDK version in the database workspace.

```sh
npm ci
npm start
```

Open [127.0.0.1:5174](http://127.0.0.1:5174/). Both `npm start` and `npm run dev` start a loopback-only SpacetimeDB server, generate bindings, publish the module, and launch Vite. The launcher watches for changes and keeps local data under `.spacetime/data`. Use Ctrl+C to stop it. Set `SPACETIME_DEV_PORT` or `VITE_PORT` if a port is occupied.

Create a private project to try the membership boundary. The seeded demo board is shared among connected users. Private projects and their issues are visible only to project members. Use separate browser profiles for separate identities. The default sign-in is a local development identity. [Try the optional Keycloak profile](docs/keycloak.md) for OIDC sign-in.

If the connection fails, select **Retry** to reconnect with the same identity. A browser can hold an obsolete local identity after you recreate its database. In that case, **Reset local identity** starts a fresh local session for that server and database. Private projects stay tied to the identity that created them.

## Try a reminder

On the demo board, choose an issue with **Open** status and select **Remind me in 5 seconds**. The issue shows your scheduled time and updates when the reminder fires. Keep the demo board open in a second browser profile to see the transient demo event. Your reminder status is visible to your profile.

The starter also includes a module-level HTTP liveness route. Try it while the local stack is running.

```sh
curl http://127.0.0.1:3001/v1/database/chinese/route/healthz
```

## Project layout

Organize by domain first. Every domain exposes its entry points through `index.ts`. On the backend, `domain/` holds plain TypeScript business rules and `spacetime/` holds tables, reducers, views, and procedures. On the frontend, `data/` holds query hooks, command hooks, and event subscriptions. Components and form schemas live in `ui/`.

The [layout guide](docs/layout.md) maps the directories, explains their import boundaries, and shows where procedures, schedules, event tables, HTTP handlers, and migrations fit.

The [adaptation guide](docs/adapt-starter.md) shows how to trim the advanced examples and introduce your first domain using the same structure.

## What earns its place?

| Piece | Where the example uses it | When to simplify |
| --- | --- | --- |
| SpacetimeDB + Vite + TypeScript | Local full-stack loop, typed reducer calls, and live read models | The core of this starter. |
| TanStack Router | Project and status in a shareable URL | A single screen with no URL state can use component state. |
| TanStack Query | The official adapter exposes subscribed rows through the Query cache. | The native SpacetimeDB React hooks are an option if Query has no other role in your app. |
| TanStack Form + Zod | Field validation and typed submission. Zod also validates URL state. | A single basic input may only need native form handling. |
| XState Store | Shared UI state between the board and editor. | Keep route-owned interaction state in the route store as you introduce new screens. |
| Keycloak | Optional profile for real sign-in and token-based identities | The demo runs with a development identity. Use an OIDC provider for deployments needing accounts. |

## Developer commands

| Command | What it does |
| --- | --- |
| `npm start` or `npm run dev` | Start the full local stack with file watching. |
| `npm run generate` | Regenerate the typed client from the module. `npm run bindings` is an alias. |
| `npm run bindings:check` | Compare fresh bindings with the checked-in files using a temporary output directory. |
| `npm run build` | Build both the SpacetimeDB module and the web bundle. |
| `npm run check` | Typecheck both workspaces. |
| `npm test` | Run the database module tests. |
| `npm run verify` | Run the binding check, type checks, module tests, and build. |
| `npm run test:e2e` | Launch an isolated local stack and run the Chromium browser tests. |

For browser tests, run `npx playwright install chromium` once and stop any dev server running from the same project folder. CI runs `npm run verify` and the browser suite.
