# Project layout

The radical catalog is a read-only domain. SpacetimeDB seeds one table with the reference data, and the browser subscribes to it through generated bindings. The numbers lesson derives its 100 entries locally. Each lesson route owns browsing and session state. Both use the same session flow, which keeps selected cards and results in the browser until the session ends.

## Database module

- `spacetimedb/src/domains/radicals/domain/` holds the reference catalog as plain TypeScript.
- `spacetimedb/src/domains/radicals/spacetime/` holds the table and the initialization code that publishes the catalog.
- `spacetimedb/src/schema.ts` registers tables. `spacetimedb/src/index.ts` exports the module's handlers.
- `spacetimedb/test/` covers domain and database behavior.

Keep domain rules independent of the database runtime. Put SpacetimeDB types, tables, reducers, views, and procedures in the owning domain's `spacetime/` directory.

## Browser

- `web/src/app/bootstrap/` initializes the connection and React providers. Keycloak callback processing completes before the router starts. On other routes the optional auth check runs alongside the public app.
- `web/src/app/routes/` holds routes and their XState Store interaction state.
- `web/src/domains/radicals/data/` subscribes to the catalog using generated bindings.
- `web/src/domains/radicals/ui/` renders radical cards. Their audio and attribution are in `web/public/audio/radicals/`.
- `web/src/domains/numbers/` defines the numbers catalog, checks number answers, and renders the cards. Their audio and attribution are in `web/public/audio/numbers/`.
- `web/src/domains/chengyu/` holds the ten idioms, their source notes, and their word-by-word readings and glosses. The idiom and example views share the renderer for aligning Hanzi, Pinyin, Wade–Giles, and German glosses. The Chengyu route uses the shared session flow with a choice of three answers. Audio is in `web/public/audio/chengyu/`.
- The Chengyu route keeps the sentence playback rate across cards. Estimated word starts drive the marker and seek position for audio in `web/public/audio/chengyu/sentences/`. Word preview plays an isolated recording from `web/public/audio/chengyu/words/`, using the sentence ID and the 1-based position in its decoding array. The passive listening provider lives at the router root so marked sentences can repeat while the user changes lessons.
- `web/src/shared/ui/` holds the pronunciation control and the card wheel used across lessons.
- `web/src/infrastructure/` holds connection lifecycle code. `auth/` owns the Keycloak browser session independently of the public SpacetimeDB connection.
- `tests/e2e/` exercises the browser and database together.

Interactive controls use [Vercel UI SDK for React](https://ui-sdk.dev/docs/react/components), with styling in `web/src/app/styles.css`.

Import frontend domains through their `index.ts`. After changing the database contract, run `npm run generate` and include `web/src/module_bindings/` with the source changes.
