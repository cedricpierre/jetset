# Jetset development

## Setup

Install the Bun version pinned in `package.json` and run:

```sh
bun install --frozen-lockfile
bun run check
```

Bun builds a standard ESM bundle from `packages/index.ts`. Bun emits its declarations during the same build. The generated AOT source is not published; Jetset is a browser ESM library. The informational AOT compiler-options warning during declaration emission is expected because Jetset does not distribute AOT source. The public type check validates `dist/index.d.ts` and the declarations it imports. The bundle and declarations are distributed in the single `@jetset/jetset` package.

Read the repository [agent instructions](../AGENTS.md), [architecture](architecture.md), [engineering principles](design-principles.md), [decisions](decisions.md) and [anti-patterns](anti-patterns.md) before changing framework internals. See the [engineering audit](engineering-audit.md) for the current baseline and proposed CI controls.

## Module boundaries

```text
widgets -> dom -> core
widgets -> core (where needed)
router  -> dom -> core
store   -> core
```

Source modules import each other directly; the examples use the public `@jetset/jetset` entry point. Core is platform-independent and must stay free of DOM or browser dependencies.

## Quality and contribution workflow

Use `bun run check` before opening a pull request. It does not modify files. Use `bun run format` when intentionally applying Bun formatting. New APIs need strict TypeScript validation and manual browser verification where they affect native DOM behavior. Keep runtime dependencies at zero, preserve direct DOM updates and lifecycle cleanup, and document intentional breaking changes in the README.

## Limitations

Store persistence is synchronous JSON storage without cross-tab synchronization. The router uses the browser History API and matches literal and parameterized paths; it supports history and hash routing, base paths and explicit route outlets but does not provide guards. Reactive array `.map(factory, key?)` subscriptions reconcile factory results with one Map of retained entries, using object identity and occurrence index by default or an explicit key. Keyed plain records have per-entry replaceable reactive sources so field bindings and widget instances survive immutable data refreshes. Entries are cached directly by identifier; occurrence buckets are allocated only for duplicates in unkeyed mappings. Native reactive array enumeration tracks a structural dependency rather than every index, while selectors retain normal fine-grained tracking. DOM reconciliation skips identical entry sequences, preserves a longest increasing subsequence of retained ranges on reorder, and avoids redundant text, attribute and style writes. A sole reactive text expression uses a persistent text node instead of comment boundaries; dynamic fragments still use anchors. DOM mounts and moves the corresponding ranges without wrapper elements. Ordinary dynamic arrays are rebuilt on updates. Core `when()` produces a lazy conditional expression consumed by the ordinary content renderer. SSR, hydration, and broader form controls remain future work. The current two-way bindings include text inputs, textareas, checkboxes and selects; native form resets are not synchronized back to reactive values.

## Documentation workflow

Edit the English Markdown guides under `docs/guide/` and link new pages from [the documentation index](index.md). Keep examples aligned with the public exports and document intentional API changes in the same pull request.

The proposed site generator is VitePress. It can build these guides as a static documentation site without adding a runtime dependency to Jetset. TypeDoc can generate an API reference from `packages/index.ts` and TypeScript documentation comments.

Neither generator is configured yet. When adding them, keep their dependencies development-only, verify the documentation build in CI and publish only to an authorized hosting destination.

## GitHub Pages

The homepage files live at the repository root, with the task manager in `quickstart/` and Jetset UI in `ui/`. Run `bun run build` (or `bun run dev` for watch mode), then serve the repository root over HTTP. Bun builds the framework in `dist/` and bundles Jetset UI in `ui/dist/`. Local URLs match GitHub Pages URLs, including project-relative paths.

The Pages workflow validates pull requests and deploys only from `main`. After `bun run check`, it stages the homepage files, `llms.txt`, `quickstart/`, the browser files and assets in `ui/`, and `dist/index.js` with its source map in `pages-dist/` for upload. TypeScript UI sources, source packages, development scripts and dependencies are not published. The repository owner must select GitHub Actions in the Pages settings before deployment.

Jetset UI lives in `ui/`. Its components, studio, documentation and interactive examples are written in TypeScript. Component recipes refer to CSS design tokens in `ui/theme.css`. The documentation app composes the library's own components and uses the Jetset Router. The project keeps this layer separate from Jetset's source packages.

For local UI development, run `bun run dev`, serve the repository root with a static HTTP server and open `/ui/`. `bun run build:ui` builds the UI bundles on demand, and `bun run typecheck:ui` checks the sources against the built framework declarations. Tailwind and Highlight.js browser assets are checked in under `ui/vendor/` and shared with the homepage; see the [vendor update instructions](../ui/vendor/README.md).
