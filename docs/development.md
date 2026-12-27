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
@jetset/ui  ->  @jetset/router -> @jetset/core
@jetset/store -> @jetset/core
```

Source imports always use package names, never paths into another package. `@jetset/core` is platform-independent and must stay free of DOM or browser dependencies. Every package has an explicit `package.json` export and its own TypeScript build configuration.

## Quality and contribution workflow

Use `bun run check` before opening a pull request. It does not modify files. Use `bun run format` when intentionally applying Biome formatting. New APIs need strict TypeScript validation and manual browser verification where they affect native DOM behavior. Keep runtime dependencies at zero, preserve direct DOM updates and lifecycle cleanup, and document intentional breaking changes in the README.

## Limitations

Store persistence is synchronous JSON storage without cross-tab synchronization. The router uses the browser History API and matches literal and parameterized paths; it does not provide guards or automatically render route outlets. SSR, hydration, immutable keyed-item updates, and broader form controls remain future work. The current two-way bindings cover text input values and checkbox state; native form resets are not synchronized back to reactive values.
