# Jetset development

## Setup

Install Bun 1.2.15 and run:

```sh
bun install --frozen-lockfile
bun run check
```

Bun is a development dependency only. Packages emit ordinary ESM and do not import Bun APIs.

## Package boundaries

```text
@jetset/ui  ->  @jetset/dom  ->  @jetset/core
@jetset/store     (reserved, no implementation)
@jetset/router    (reserved, no implementation)
```

Source imports always use package names, never paths into another package. `@jetset/core` is platform-independent and must stay free of DOM or browser dependencies. Every package has an explicit `package.json` export and its own TypeScript build configuration.

## Tests

Unit tests are colocated in `packages/*/tests` and use `bun:test`. They run against built package entry points so dependency boundaries and singleton behavior match consumer usage. Browser automation is deliberately outside the development toolchain; use a browser and any static file server for manual example checks.

## Quality and contribution workflow

Use `bun run check` before opening a pull request. It does not modify files. Use `bun run format` when intentionally applying Biome formatting. New APIs need strict TypeScript coverage, unit tests, and browser coverage where they affect native DOM behavior. Keep runtime dependencies at zero, preserve direct DOM updates and lifecycle cleanup, and document intentional breaking changes in the README.

## Limitations

The store and router packages are not implemented. SSR, hydration, immutable keyed-item updates, and broader form controls remain future work. The current two-way bindings cover text input values and checkbox state; native form resets are not synchronized back to reactive values.
