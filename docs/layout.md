# Project layout

Use the same domain names on both sides. Each domain defines its public entry points in `index.ts`. In the database module, keep business decisions in plain TypeScript under `domain/` and put SpacetimeDB integration under `spacetime/`.

## Browser

```text
web/src/
├── main.tsx                            Vite entry point
├── app/
│   ├── bootstrap/mount-app.tsx         Session startup and React providers
│   ├── routing/create-tracker-router.tsx
│   ├── routes/tracker/
│   │   ├── TrackerPage.tsx             Composes projects and issues
│   │   ├── tracker-search.ts           URL search parameters and defaults
│   │   └── tracker-panel.store.ts      Route-owned dialog state
│   └── styles.css
├── domains/
│   ├── issues/
│   │   ├── index.ts                   Public entry points for the tracker
│   │   ├── data/
│   │   │   ├── issue-queries.ts        Live read hooks
│   │   │   ├── issue-commands.ts       Typed reducer and procedure hooks
│   │   │   └── issue-events.ts         Transient SDK event subscription
│   │   └── ui/
│   │       ├── DemoReminderNotice.tsx
│   │       ├── NewIssueDialog.tsx
│   │       ├── IssueDetailsDialog.tsx
│   │       ├── IssueReminder.tsx
│   │       ├── IssueStatusBadge.tsx
│   │       └── new-issue-form-schema.ts
│   └── projects/
│       ├── index.ts
│       ├── data/
│       │   ├── project-queries.ts
│       │   └── project-commands.ts
│       └── ui/
│           ├── NewProjectDialog.tsx
│           └── new-project-form-schema.ts
├── infrastructure/
│   ├── auth/session.ts                 Local and Keycloak sessions
│   └── spacetime/runtime.ts            Connection and Query adapter
├── shared/ui/
│   ├── Dialog.tsx
│   └── form-feedback.tsx
├── module_bindings/                    Generated SpacetimeDB client
└── vite-env.d.ts
```

- Put components and form schemas in the domain's `ui/` directory. Components call their domain's `data/` hooks. The hooks use generated bindings to subscribe to views and invoke reducers.
- Put URL search schemas beside their routes. Keep state used across two domains, such as which tracker dialog is open, with the route that coordinates it.
- Put session setup and the connection lifecycle in `infrastructure/`. Keep `shared/ui/` focused on primitives that work independently of any route or domain.
- Import a domain by its directory from outside the domain. Use direct file imports within the domain. Run `npm run generate` after changing the module contract to regenerate `module_bindings/`. CI compares these files with fresh output.

## Database module

```text
spacetimedb/
├── src/
│   ├── index.ts                        SpacetimeDB entry point and exports
│   ├── schema.ts                       Table registration and context types
│   ├── bootstrap/
│   │   ├── seed-demo.ts               Seed data for a new database
│   │   └── http-handlers.ts           Module-level HTTP routes
│   └── domains/
│       ├── issues/
│       │   ├── index.ts                Public domain entry points
│       │   ├── domain/
│       │   │   ├── issue.ts           Validation and issue status rules
│       │   │   └── reminder.ts        Reminder rules and timing
│       │   └── spacetime/
│       │       ├── tables.ts           Stored rows and indexes
│       │       ├── reducers.ts         Transactional commands
│       │       ├── procedures.ts       Typed request and response
│       │       └── views.ts            Subscribable read models
│       ├── projects/
│       │   ├── index.ts
│       │   ├── domain/project.ts        Project names, IDs, and demo policy
│       │   └── spacetime/
│       │       ├── tables.ts
│       │       ├── reducers.ts
│       │       └── views.ts
│       └── membership/
│           ├── index.ts
│           ├── domain/
│           │   ├── membership-key.ts
│           │   └── session-policy.ts
│           └── spacetime/
│               ├── tables.ts
│               ├── reducers.ts         Connection lifecycle and write guards
│               └── views.ts            Read scopes for issues and projects
└── test/tracker.module.test.ts          Module rules and authorization
```

- Put business logic under `domain/`. Give it ordinary TypeScript inputs and outputs so it can run on its own. Reducers translate validation failures into `SenderError` at the SpacetimeDB boundary.
- Define storage and indexes in `spacetime/tables.ts`, transactional writes and lifecycle handlers in `spacetime/reducers.ts`, and read projections and scopes in `spacetime/views.ts`. Adapters load the facts a rule needs, apply the rule, and persist the result.
- Export the operations other domains can use from each domain's `index.ts`. The module's `src/index.ts` selects which reducers, views, and lifecycle hooks SpacetimeDB registers. `schema.ts` imports the table definitions directly so the schema can initialize before reducers and views register.
- Test backend rules under `spacetimedb/test/`. Put scenarios that exercise the browser and database together under `tests/e2e/`.

## SpacetimeDB extension points

| Element | Where it goes | When to use it |
| --- | --- | --- |
| Procedures | `spacetime/procedures.ts` | Return a typed result to a caller or call an external service. Open database transactions explicitly with `ctx.withTx()`. [Procedures](https://spacetimedb.com/docs/functions/procedures/) |
| Scheduled work | `tables.ts` and `reducers.ts` or `procedures.ts` | Put the schedule table beside the domain's tables and bind the callback with `onSchedule`. Give related jobs a `jobs.ts` when they have enough code to read together. [Schedule tables](https://spacetimedb.com/docs/tables/schedule-tables/) |
| Event tables | `spacetime/tables.ts` | Use `event: true` for transient signals and consume them through the SDK's `onInsert` callback. Use persistent rows and views for a queryable history. [Event tables](https://spacetimedb.com/docs/tables/event-tables/) |
| Lifecycle reducers | `bootstrap/seed-demo.ts` and the owning domain's `reducers.ts` | Seed a fresh database in `init`. Put connection and disconnection behavior with the domain responsible for it. [Lifecycle reducers](https://spacetimedb.com/docs/functions/reducers/lifecycle/) |
| HTTP handlers | `spacetime/http-handlers.ts` for a domain route, or `bootstrap/http-handlers.ts` for a module route | Accept plain HTTP requests or webhooks. Custom routes are beta, and handlers validate the credentials required by their route. [HTTP handlers](https://spacetimedb.com/docs/functions/http-handlers/) |
| Module environment | `schema.ts` | Declare module settings such as the allowed Keycloak issuer and audience. [Environment variables](https://spacetimedb.com/docs/databases/environment-variables/) |
| Migrations | Domain `tables.ts` and module-level `migrations/` for explicit rollout work | Publish compatible schema changes directly. For incompatible changes, document the rollout order and keep any backfill code with it. [Automatic migrations](https://spacetimedb.com/docs/databases/automatic-migrations/) · [Incremental migrations](https://spacetimedb.com/docs/databases/incremental-migrations/) |
| Native submodules | Register through `schema.ts` and the module entry point when a package needs a namespace | Use for a reusable SpacetimeDB module that can be mounted in another app. [Modules](https://spacetimedb.com/docs/modules/) |

Add a file when a feature uses it. Keep the same dependency direction throughout. Adapters import plain TypeScript rules from `domain/` and handle timestamps, transactions, and SDK types at the boundary. Keep external calls outside `withTx()` callbacks, which can run more than once. [Procedure transactions](https://spacetimedb.com/docs/functions/procedures/#accessing-the-database)

## Follow an issue submission

1. [NewIssueDialog.tsx](../web/src/domains/issues/ui/NewIssueDialog.tsx) validates input with its adjacent Zod schema.
2. [issue-commands.ts](../web/src/domains/issues/data/issue-commands.ts) calls the generated `createIssue` reducer.
3. [reducers.ts](../spacetimedb/src/domains/issues/spacetime/reducers.ts) checks access, applies the issue rules from `domain/`, and inserts the issue in one transaction.
4. [views.ts](../spacetimedb/src/domains/issues/spacetime/views.ts) exposes the row to callers who can see its project. [issue-queries.ts](../web/src/domains/issues/data/issue-queries.ts) subscribes through the SpacetimeDB adapter and the tracker renders the update.

For a new issue command, follow those same files. When a feature has its own rules, storage, and vocabulary, give it a directory under the relevant `domains/` folder.

## Follow an issue reminder

1. [IssueReminder.tsx](../web/src/domains/issues/ui/IssueReminder.tsx) calls the typed procedure and displays the time it returns.
2. [procedures.ts](../spacetimedb/src/domains/issues/spacetime/procedures.ts) checks access, uses the [plain TypeScript rules](../spacetimedb/src/domains/issues/domain/reminder.ts), and writes a schedule and a durable reminder in one transaction. Repeating the request while it is scheduled returns the same time.
3. [reducers.ts](../spacetimedb/src/domains/issues/spacetime/reducers.ts) handles the schedule. It checks that the issue is still open and that the requester still has access, then marks the reminder delivered or cancelled.
4. The caller-scoped `myIssueReminders` view updates the reminder panel. Delivery on the shared demo board also emits an `event: true` row containing the public issue ID. [issue-events.ts](../web/src/domains/issues/data/issue-events.ts) listens for that transient signal through the native SDK.

The [liveness handler](../spacetimedb/src/bootstrap/http-handlers.ts) is a separate module-level example. With the local stack running, call `GET /v1/database/chinese/route/healthz` on port 3001.
