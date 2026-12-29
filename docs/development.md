# Jetset development

## Setup

Install Bun 1.2.15 and run:

```sh
bun install --frozen-lockfile
bun run check
```

Bun builds a standard ESM bundle from `packages/index.ts`. TypeScript emits its declarations separately. Both are distributed in the single `@jetset/jetset` package.

## Module boundaries

```text
widgets -> dom -> core
router  -> dom -> core
store   -> core
```

Source modules import each other directly; the examples use the public `@jetset/jetset` entry point. Core is platform-independent and must stay free of DOM or browser dependencies.

## Quality and contribution workflow

Use `bun run check` before opening a pull request. It does not modify files. Use `bun run format` when intentionally applying Biome formatting. New APIs need strict TypeScript validation and manual browser verification where they affect native DOM behavior. Keep runtime dependencies at zero, preserve direct DOM updates and lifecycle cleanup, and document intentional breaking changes in the README.

## Limitations

Store persistence is synchronous JSON storage without cross-tab synchronization. The router uses the browser History API and matches literal and parameterized paths; it supports history and hash routing, base paths and explicit route outlets but does not provide guards. Reactive array `.map(factory, key?)` subscriptions reconcile factory results with one Map of retained entries, using object identity and occurrence index by default or an explicit key. Keyed plain records have per-entry replaceable reactive sources so field bindings and widget instances survive immutable data refreshes. Entries are cached directly by identifier; occurrence buckets are allocated only for duplicates in unkeyed mappings. Native reactive array enumeration tracks a structural dependency rather than every index, while selectors retain normal fine-grained tracking. DOM reconciliation skips identical entry sequences, preserves a longest increasing subsequence of retained ranges on reorder, and avoids redundant text, attribute and style writes. A sole reactive text expression uses a persistent text node instead of comment boundaries; dynamic fragments still use anchors. DOM mounts and moves the corresponding ranges without wrapper elements. Ordinary dynamic arrays are rebuilt on updates. Core `when()` produces a lazy conditional expression consumed by the ordinary content renderer. SSR, hydration, and broader form controls remain future work. The current two-way bindings cover text input values and checkbox state; native form resets are not synchronized back to reactive values.

## Documentation workflow

Edit the English Markdown guides under `docs/guide/` and link new pages from [the documentation index](index.md). Keep examples aligned with the public exports and document intentional API changes in the same pull request.

The proposed site generator is VitePress. It can build these guides as a static documentation site without adding a runtime dependency to Jetset. TypeDoc can generate an API reference from `packages/index.ts` and TypeScript documentation comments.

Neither generator is configured yet. When adding them, keep their dependencies development-only, verify the documentation build in CI and publish only to an authorized hosting destination.

## GitHub Pages

`bun run build:pages` assembles the homepage, built bundle and both demonstrations in `pages-dist`. The Pages workflow builds on pull requests and deploys only from `main`. The repository owner must select GitHub Actions in the Pages settings before deployment. The site uses no new runtime dependencies; the ERP uses a local mock model with stock reservation, order transitions and customer/product creation, with tests in `example/tests/model.test.js`.

Jetset Builder lives in `builder/`. Its model and code generator are independent of the UI; the editor uses native Jetset widgets, reactive lists and a persistent Store. It manages a versioned project model with a shared layout, routes and reusable widget definitions. It exports standard ESM files and the browser bundle in a dependency-free ZIP, not a proprietary template. Preview mounts the actual router in an independent iframe; hash mode is used there even when the exported application uses history mode.
