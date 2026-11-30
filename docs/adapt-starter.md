# Adapt the starter

Keep the database module, generated bindings, React providers, and routing as your app’s foundation. Use the tracker to learn the path from a pure domain rule to a reducer, typed client hook, and live view. XState Store remains the home for UI state such as the active panel.

## Start with the live tracker

Run `npm ci` and `npm start` from the project root. Try creating or closing an issue while the same board is open in another browser profile.

Make schema experiments in a separate working copy with a fresh local database. The example uses separate ports so both copies can run at once.

```sh
SPACETIME_DATABASE=first-app SPACETIME_DATA_DIR=.spacetime/first-app \
  SPACETIME_DEV_PORT=3002 VITE_PORT=5175 npm start
```

Open [the fresh app](http://127.0.0.1:5175/). To set a permanent database name for that copy, update `database` in `spacetime.json`. The start script passes the chosen database and server to Vite.

## Trim the advanced examples

The shortest path to a lean app keeps projects, membership, issue creation and status updates, and the tracker’s XState panel store. Make the following edits together.

1. **Remove reminder consumers.** In `web/src/domains/issues`, remove `useScheduleIssueReminder` from `data/issue-commands.ts` and `useIssueReminder` from `data/issue-queries.ts`. Remove the reminder component and event notice from `ui/IssueDetailsDialog.tsx`. Remove `DemoReminderNotice`, `useDemoReminderDelivery`, and their wiring from `web/src/app/routes/tracker/TrackerPage.tsx` and the issue barrel. Then delete `data/issue-events.ts`, `ui/DemoReminderNotice.tsx`, `ui/IssueReminder.tsx`, and their CSS rules in `web/src/app/styles.css`.
2. **Remove the reminder backend.** In `spacetimedb/src/domains/issues`, remove the `deliverIssueReminder` reducer and its imports, remove `myIssueReminders` from `spacetime/views.ts`, and delete `spacetime/procedures.ts` and `domain/reminder.ts`. Remove the `issueReminders`, `issueReminderSchedules`, and `demoReminderDelivered` tables from `spacetime/tables.ts` and `spacetimedb/src/schema.ts`. Remove the three reminder function exports from the domain barrel and `spacetimedb/src/index.ts`.
3. **Remove the HTTP example if you only need SDK connections.** Remove the `healthz` and `httpRouter` export from `spacetimedb/src/index.ts`, then delete `spacetimedb/src/bootstrap/http-handlers.ts`. Update any health check that calls the example route.
4. **Update the example tests and docs.** Remove the reminder test block and its procedure harness from `spacetimedb/test/tracker.module.test.ts`. Remove `tests/e2e/reminders.spec.ts` and the reminder assertions from `tests/e2e/tracker.spec.ts`. Keep the two-browser issue update and private project assertions. Update the walkthroughs in `README.md` and `docs/layout.md`.

Regenerate the client API once the sample’s schema and exports agree. Stop the dev stack from that copy before running Playwright. Install its browser with `npx playwright install chromium` on first use.

```sh
npm run generate
npm run verify
npm run test:e2e
```

If the generator asks to remove obsolete files in the generated directory, accept after checking the paths it lists. Commit the generated binding changes with the code that consumes them. The generator updates `web/src/module_bindings` from the module. For a database that already contains app data, begin with additive changes and stage any removals after data and client migrations. Follow the [layout guide’s migration notes](layout.md#spacetimedb-extension-points) before publishing.

## Give your app its own domain

Add a small live feature while the tracker still builds. For example, start with notes owned by a project.

1. Add `spacetimedb/src/domains/notes` with plain rules in `domain/` and adapters in `spacetime/tables.ts`, `reducers.ts`, and `views.ts`. Start with a private table, a create-note reducer, and a scoped view. Follow the issue reducer’s caller and project checks for writes and the issue view’s visible project scope for reads.
2. Register the table in `spacetimedb/src/schema.ts`. Export the reducer and view from the notes `index.ts` and re-export them from the module’s root `index.ts`. Add seed data in `spacetimedb/src/bootstrap/seed-demo.ts` only if a fresh database should contain a sample note. Then run `npm run generate`.
3. Add `web/src/domains/notes` with `data/` hooks using the generated reducer and view, plus `ui/` components. Register a `/notes` route next to the tracker in `web/src/app/routing/create-tracker-router.tsx`. Give the route an XState Store for its form or panel state, following `web/src/app/routes/tracker/tracker-panel.store.ts`.
4. Cover one domain rule, one access rule, and one live update in tests. Run `npm run verify` and `npm run test:e2e`. When the new feature is ready, replace the tracker at `/` and update the new feature’s links and route API calls in the same edit.
5. Remove the tracker route, search schema, panel store, and issue-specific tests. Point shared browser checks at the new landing page. Rename the startup copy in `web/src/app/bootstrap/mount-app.tsx` and the page title in `web/index.html`. Remove the old issue registrations from the module exports, schema, and seed, then delete the old `domains/issues` directories from both workspaces. Keep the projects and membership domains if notes use them. If you also retire projects, first move the notes feature onto its new access model. Keep the membership session policy, accepted connections table, and connection lifecycle reducers if you use Keycloak. Regenerate and verify after removing the old exports.
