# Component reference authoring

Jetset UI takes inspiration from the organization of the [Nuxt UI component reference](https://ui.nuxt.com/docs/components), not its Vue API or implementation. Document the Jetset classes that actually exist.

- Keep category membership in `catalog.js`. Register a detailed page in `component-pages.js` only after it has a working example. The catalog, sidebar and router consume this same registry.
- Give each component a short description, a working usage example and a table of constructor arguments and options. Add examples for meaningful variants and interactions, and document native semantics, state ownership, accessibility and known limitations.
- The example factory receives no arguments and returns fresh Jetset content on each call. The reference renders the factory's own JavaScript source with its imports, so previews and snippets cannot drift. The examples return content to mount in an application; the docs app performs the actual mounting.
- Use the existing `ComponentDocsPage` renderer. For related components, extend the relevant category reference module instead of duplicating page layouts. Avoid adding generic options or methods that the component does not actually implement.
- Literals stay literals. Demonstrate writable references only where the caller needs to observe or change state; getters are read-only sources. Use native HTML and `attr()`, not Vue props, events or slots.
- Cite the relevant theme recipe in `components/theme.js` when useful. Do not promise full Nuxt UI behavior or keyboard/accessibility guarantees that are not implemented.
- Run `bun run check` and `bun run build:pages`. Review the example in a browser before making native interaction or accessibility claims.

The component reference is incremental. Catalog entries without a registered page are deliberately marked pending, not linked to placeholder documentation.
