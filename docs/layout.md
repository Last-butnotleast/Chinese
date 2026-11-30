# Project layout

The radical catalog is a read-only domain. SpacetimeDB seeds one table with the reference data, and the browser subscribes to it through generated bindings. The learning route owns the browsing and session state. A session keeps its selected cards and results in the browser until it ends.

## Database module

- `spacetimedb/src/domains/radicals/domain/` holds the reference catalog as plain TypeScript.
- `spacetimedb/src/domains/radicals/spacetime/` holds the table and the initialization code that publishes the catalog.
- `spacetimedb/src/schema.ts` registers tables. `spacetimedb/src/index.ts` exports the module's handlers.
- `spacetimedb/test/` covers domain and database behavior.

Keep domain rules independent of the database runtime. Put SpacetimeDB types, tables, reducers, views, and procedures in the owning domain's `spacetime/` directory.

## Browser

- `web/src/app/bootstrap/` initializes the connection and React providers.
- `web/src/app/routes/` holds routes and their XState Store interaction state.
- `web/src/domains/radicals/data/` subscribes to the catalog using generated bindings.
- `web/src/domains/radicals/ui/` renders learning cards and the shared pronunciation control. The bundled audio and attribution are in `web/public/audio/radicals/`.
- `web/src/infrastructure/` holds connection lifecycle code.
- `tests/e2e/` exercises the browser and database together.

Interactive controls use [Vercel UI SDK for React](https://ui-sdk.dev/docs/react/components), with styling in `web/src/app/styles.css`.

Import frontend domains through their `index.ts`. After changing the database contract, run `npm run generate` and include `web/src/module_bindings/` with the source changes.
