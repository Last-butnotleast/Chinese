# Working in this starter

Read [README.md](README.md) for setup, project ports, and developer commands. Use the [layout guide](docs/layout.md) for framework boundaries and the [adaptation guide](docs/adapt-starter.md) when adding a domain or trimming the demo.

- Keep business rules in each backend domain’s `domain/` directory. Put SpacetimeDB tables, reducers, views, and procedures in `spacetime/`. Register tables in `spacetimedb/src/schema.ts` and module exports in `spacetimedb/src/index.ts`.
- Expose frontend domain APIs through `index.ts`. Keep data hooks in `data/`, UI in `ui/`, and route-owned interaction state in XState Store.
- Regenerate `web/src/module_bindings/` with `npm run generate` after module contract changes. Include the generated changes with their source.
- Run `npm run verify` and `npm run test:e2e` to validate changes. Use an isolated copy for browser checks when a dev stack is already running.
- Preserve `.spacetime/data`. Use a separate data directory and distinct ports when running another local stack.
