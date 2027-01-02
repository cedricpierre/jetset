# Architecture

This describes the source at main commit `6bdb973` (2026-12-30), not the earlier pnpm workspace or experimental branch structure. The public behavior is documented in the [guides](index.md); the [decision record](decisions.md) explains the constraints.

## Distribution and dependencies

```text
packages/index.ts (public entry)
  ├─ core
  ├─ dom ──────> core
  ├─ widgets ──> dom (+ core as needed)
  ├─ router ───> dom + core
  └─ store ────> core

ui/               -> built public entry (dist/index.js)
main.js, quickstart/ -> built public entry
```

Bun (version pinned in `package.json`) bundles `packages/index.ts` into standard ESM and emits TypeScript declarations. There is one public framework package, with no runtime dependencies. The private `benchmarks/` package has its own lockfile and tooling; it is excluded from distribution. The folders below are internal source modules, not independently distributed workspaces. Do not use the aggregate entry point for internal module dependencies. Internal exports need not become public exports. Maintain the existing dependency direction, including for type-only imports; core must remain independent of DOM globals.

| Module  | Responsibility                                                                                 | Primary source                                                            |
| ------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| core    | Reactive state, tracking, scheduling, projections, lazy conditionals                           | `core/src/reactivity.ts`, `mapping.ts`, `when.ts`                         |
| dom     | Native element identity, composition, binding, mounting, range reconciliation, scoped disposal | `dom/src/widget.ts`, `binding.ts`, `content.ts`, `mapping.ts`, `scope.ts` |
| widgets | Typed, style-neutral native HTML primitives and controls                                       | `widgets/src/`                                                            |
| router  | URL resolution, matching, navigation, browser ownership and native router widgets              | `router/src/`                                                             |
| store   | Shared writable state and optional synchronous JSON persistence                                | `store/src/index.ts`                                                      |

Paths in the table are relative to `packages/`. `ui/components/` implements styled component classes using shared CSS token values in `ui/theme.css` and variable references/recipes in `theme.ts`. It must consume the framework, not push styling or application concerns into the native primitives. Bun bundles the UI's TypeScript sources into `ui/dist/`, sharing code between entry points and importing the built framework as a separate module. `ui/docs/` demonstrates those components through the router; the repository root contains the static homepage and `quickstart/` contains the runnable example. The site uses the same paths locally and on GitHub Pages. The current build is not an SSR or hydration pipeline.

## Core

- All public state follows the `.value` contract. Writable primitives use a Proxy over a holder; plain arrays and records are proxied on access, with cached identity. Opaque native objects and class instances remain native. Record fields expose stable binding references. Preserve reserved `value` and array access semantics.
- `reactive(getter)` evaluates lazily, caches its result, invalidates synchronously and exposes a read-only reference. It is not a deep freeze of the returned object. Sources must not retain an unreachable derived reference, hence weak subscriptions and finalization cleanup.
- `watch` supports effects and source/callback overloads, immediate and bounded/deep traversal. Callbacks do not track their own reads. Disposers remove pending and subscribed effects. Nested `batch` flushes at the outer boundary and deduplicates cascades. Derived invalidation precedes ordinary effects; cycle and exception handling must recover.
- Dependency tracking uses a WeakMap keyed by target, per-key subscriber sets, ordered effect dependencies and a cursor; scheduling uses a live pending Set and per-effect flush counters. These are implementation choices, not public API.
- Array `.map(factory, key?)` creates a lazy, subscription-local projection, not a JavaScript Array. Native enumeration tracks a structural dependency; selectors still track their reads. Ordinary native array APIs are available on `.value`, not on the reactive array facade.
- `when()` returns a lazy getter, evaluating only the selected branch. The renderer—not core—observes and realizes content.

## DOM

`Widget` extends `BoundElement`. The latter owns the single `node` reference and a lazily allocated binding registry. A native widget creates its root early when a document exists and keeps it across remounts; a composing widget can forward a rendered widget's root or mount content in its own element. `element` is exposed only when mounted. Constructor does not activate reactive effects. Mounting attaches bindings, listeners and children, then invokes `onMount`; failure rolls back. Unmount stops watchers, calls the lifecycle hook, releases bindings/listeners/children and removes the root. Native nodes are retained; composite nodes are released.

`this.bind()` handles literal values, reactive refs and getter values, keyed replacement and optional native event write-back. Literal changes to an existing native root do not need a retained binding; composite roots replay necessary bindings on remount. Only writable references receive a write-back listener. Attribute/style/data/class writers own value-specific behavior, not separate lifecycle systems. Dynamic classes use weak element ownership to preserve overlapping and static classes. Event handlers have their own lazy list because event subscription is not value binding.

`scope.ts` manages scoped watches in render, mount and event callbacks using a WeakMap; each watch is explicitly disposed. User-created resources outside those callbacks need their own owner and cleanup. `content.ts` implements content mounting and disposal; it receives the Widget constructor once to avoid a runtime import cycle. Child mounting and disposal run untracked where needed. A sole reactive text node is updated in place without comment anchors; fragments retain insertion anchors where necessary.

Core mapping owns data identity; DOM mapping owns mounted ranges. Keyed plain records can be rebound after immutable replacement; other values recreate content if they cannot be rebound. Unkeyed duplicates retain occurrence identity, with direct cache entries for unique identifiers and buckets only when repeated. DOM reconciliation skips identical entry sequences, moves complete ranges and uses a longest increasing subsequence to avoid unnecessary moves. Do not replace this with full subtree rendering.

## Native controls, routing and state

Native widgets specialize `Widget<E>` for accurate browser element types, use fluent modifiers returning `this` and preserve HTML tags, semantics and accessibility. Forms share the binding path. Select's MutationObserver is a specific browser synchronization requirement, not an alternative binding system. `attr()` follows native HTML names, handles standard boolean attributes by presence/absence, and preserves ordinary attribute serialization. Live form state uses DOM property bindings. Native widgets do not duplicate HTML attributes through aliases.

Router supports history/hash modes, base paths, nested named routes and explicit `RouterView` outlets. RouterLink renders a real anchor, preserving native modified clicks, target/download behavior and valid hrefs. Router owns browser event cleanup; per-browser router and outlet metadata use weak maps. Store reuses core writable state (including function-valued data), optional synchronous storage and batching; persistence disposal leaves in-memory state usable.

## Conventions

Use the repository's strict TypeScript configuration (including unchecked indexed access, exact optional types and explicit overrides). Bun lint and Bun fmt use `bunfig.toml`: two spaces, single quotes and semicolons as needed. Prefer local relative module imports and type-only imports for types; existing mixed extensions/imports are not a reason for unrelated churn. Use Bun tests under `packages/<module>/tests/`; most DOM tests use instrumented test doubles. Add public-entry tests for exported contracts. For native-browser semantics, a test double is not sufficient.
