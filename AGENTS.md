# Jetset engineering instructions

Apply these rules to all changes in this repository. Read [architecture](docs/architecture.md), [engineering principles](docs/design-principles.md) and [decisions](docs/decisions.md) before changing an affected subsystem. See [anti-patterns](docs/anti-patterns.md) and [CI and audit](docs/engineering-audit.md) for review criteria.

## Non-negotiable constraints

- Native DOM, persistent widget classes, fine-grained reactivity; no virtual DOM, render loop, JSX or template compiler.
- One public package, `@jetset/jetset`; preserve internal module boundaries and zero third-party runtime dependencies. Keep the styled UI layer outside the framework.
- Preserve the Proxy-based primitive path and the single `reactive()` API. A getter creates a lazy, cached, read-only reference, not a second reactive system.
- Keep native roots persistent, one DOM reference per widget and explicit mount state. Route modifiers and control bindings through `this.bind()` rather than separate registries or observers.
- **Consumer-owned reactivity.** Pass caller-supplied literals, reactive references and getters directly to modifiers or `this.bind()` when no transformation is needed. When a modifier needs a transformed value, pass one inline getter and read its inputs with `toValue()`. Use the same getter for literal, reference and getter inputs; do not branch on `isReactive()` or `typeof` to choose between a static result and a getter. Jetset owns evaluation and dependency tracking.
- **Component-owned state.** Do not wrap input options in `reactive()` merely to observe them. Create reactive state only when the component owns state that can change; preserve caller-supplied references and write back only to writable references.
- **No UI component helpers.** Do not introduce local or shared helper functions for component logic. Keep the logic in the component and use Jetset APIs directly.
- **Name values by their role.** Use `toValue()` inline for a single read. When reusing the result, name it for what it represents (e.g. `iconName`), without a `resolved` prefix.
- **Direct UI options.** Do not use `Object.hasOwn()` to interpret component options. Use the option's allowed values or read the theme entry and fall back when it does not supply a class.
- **Direct optional content.** Put optional `Content` directly in child arrays (e.g. `[icon, body, action]`). Jetset skips `null`, `undefined` and booleans. When a condition controls whether to construct a child, use `condition ? child : null` instead of spreading a one-element or empty array.
- **Direct UI examples.** Documentation must show direct constructor calls and named imports from the public framework entry and the local UI entry. Keep playground factories, synthetic prop plumbing and rebuild mechanics internal; show structural values as literals and reactive references where they demonstrate live behavior.
- **CSS-owned UI theme.** Define design token values in `ui/theme.css`; JavaScript may reference CSS variables or bind explicit scoped overrides but must not initialize the global theme or duplicate static token values.
- Allocate collections, watchers, listeners and anchors only where necessary. Use weak ownership for object-lifetime metadata, not as a substitute for explicit cleanup.
- Follow HTML semantics and native attribute names; prefer `attr()` over redundant attribute modifier aliases. Preserve reactive list identity, native browser semantics, and lifecycle cleanup. Use standalone `when()` and reactive `.map(factory, key?)`; do not recreate retired APIs.
- Keep public signatures strict and predictable; follow the strict TypeScript configuration and Bun lint/format rules. No `any`, non-null assertions or suppression to hide a design defect.

## Work protocol

1. Inspect the current implementation, affected tests and existing primitives before proposing a change. Treat historical experiments as evidence, not current API.
2. Identify the smallest coherent design. Prefer removing duplication and obsolete code to adding a parallel mechanism, compatibility layer or speculative abstraction. Keep unrelated refactors out.
3. Preserve established behavior; ask before changing a public contract, architectural invariant, dependency policy or packaging model. Record approved durable decisions and update relevant guides in the same change.
4. Add focused regression tests for changed behavior and the relevant failure/lifecycle/identity cases. For hot paths, also test operation counts or allocations and measure before claiming a performance improvement.
5. Review the diff as a principal engineer: ownership, duplication, lifecycle, type safety, DOM writes, allocation cost, naming and public API. Green tests alone are not acceptance.
6. Run `bun install --frozen-lockfile` as needed, then `bun run check`. Bun provides type checking, linting, formatting and declaration generation; do not reintroduce separate toolchain dependencies without approval. For DOM changes, verify relevant native behavior in a real browser; report if unavailable. Never weaken tests or skip failing checks to obtain a green result.
7. Report changes, validation actually performed, trade-offs, known baseline failures and remaining risks. Do not merge, publish, or deploy unless explicitly authorized.

If a documented decision conflicts with the code or user request, surface the conflict rather than silently enforcing stale guidance. Explicit maintainer-approved changes supersede earlier decisions; update the decision record.
