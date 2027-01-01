# Jetset UI documentation

The documentation uses the native Jetset router and widgets. Its information architecture follows the [Nuxt UI catalog](https://ui.nuxt.com/docs/components), not its visual design or Vue implementation.

## Run locally

From the repository root:

```sh
bun install --frozen-lockfile
bun run build
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `/ui/`. The overview, searchable catalog and component references are hash routes, so direct links work on GitHub Pages. Tailwind's browser compiler and Highlight.js are versioned in `ui/vendor/` for the documentation and homepage only; no asset build or npm dependency is required. See the [vendor notes](../vendor/README.md) for versions, licenses and updates. The distributed Jetset runtime still has zero third-party runtime dependencies.

For UI development, run `bun run dev` and serve the repository root with `python3 -m http.server 8000 --bind 127.0.0.1`. Open `/ui/` and reload after edits. Bun writes the browser bundles to `ui/dist/` and captures the example source before bundling.

## Styling

Load `theme.css` in the UI HTML before the application script, and keep the Tailwind utility configuration in `index.html` when hosting the examples elsewhere. CSS variables are the source of truth for the design tokens; `designTokens` contains CSS variable references only. Theme scopes use `data-theme` and optional explicit overrides. No JavaScript initialization is required.

## Add a component

1. Export the widget from `ui/components/index.ts` and add its name to the relevant category in `catalog.ts`.
2. Create `components/<component-slug>.ts` and re-export its default export by component name in `components/index.ts`. The file exports an object whose `playground` is a `define(signature, description, controls, create, notes?)` call from `playground-controls.ts`. Put optional `examples`, `api`, `notes` and `theme` in the same object. See [`components/button.ts`](components/button.ts) for a complete example.
3. Use `text`, `choice`, `flag`, `number` and recipe-derived controls. The playground owns their reactive references and passes them directly to the factory. For structural constructor parameters (e.g. heading level or PIN length), mark the control as structural; the playground then reads it as a literal and rebuilds the preview only when needed.
4. Return fresh Jetset content from `create(props)`. Import component classes via the `UI` namespace and native widgets from the public entry. Use a parenthesized arrow with an expression body or a block with a final top-level return. Keep the factory private to the playground. Keep application callbacks and complex sample content explicit. Never claim a component supports options that it does not.
5. The generated page includes the live preview, constructor controls, direct constructor calls with current values as highlighted JavaScript (no factory, named imports from the framework and local UI entry), the constructor signature, and any notes or previously authored examples. Controls can also target nested sample content. Label construction-time parameters honestly and do not pretend event callbacks or complex objects are ordinary enum options.

Construction-time controls are shown as literals; other controls use caller-owned reactive references. The copied code is a standalone snapshot and does not include preview rebuild machinery. Jetset UI is source code in this repository, not a separate npm package; the `./dist/index.js` import points to the built component entry relative to `ui/`.

The catalog generates component routes using the shared template in `pages/component-doc.ts`. `pages/` also holds standalone views such as the home page, component catalog and typography guide.

The catalog and routes cover all 162 canonical widgets; compatibility aliases (`UIButton`, `TextInput`, `Error`) resolve to the documented canonical classes. Coverage is not a promise of Nuxt UI feature parity. See [the parity audit](nuxt-ui-parity.md).

Run `bun run check`. Validate interactions in a real browser when possible.
