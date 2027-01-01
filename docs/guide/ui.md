# Jetset UI

[Open Jetset UI](https://cedricpierre.github.io/jetset/ui/). It is a component library built on Jetset's native widgets and Router.

## Structure

- Each component is implemented as a Jetset widget class in `ui/components/`.
- Shared design token values live in `ui/theme.css`; `ui/components/theme.js` exposes CSS variable references and component recipes.
- The documentation app and its example pages live in `ui/docs/` and are routed with Jetset's `Router` and `RouterView`.
- The docs shell, navigation and examples reuse components from the library itself.

The overview leads to a searchable catalog of 162 canonical component references and a typography guide. References are generated from category-specific example metadata: each has a live Jetset preview, interactive constructor controls where applicable, a constructor signature, and highlighted, copyable JavaScript. Reactive options update existing bindings; construction-time values are marked separately. The previously authored detailed examples remain available.

The UI components live in this repository; they are not exported by the published `@jetset/jetset` package. In examples, import framework primitives from `@jetset/jetset` (or the local `dist/index.js`) and styled components from the local UI component barrel. See [the documentation authoring guide](../../ui/docs/README.md) to add a reference.

## Styling

Load `ui/theme.css` with a regular stylesheet link (relative to the page). It defines the defaults, body styling, and scoped light/dark palettes. The documentation host also configures Tailwind utilities with `@theme inline` aliases to these variables in `ui/index.html`. Reuse that utility setup when hosting the UI elsewhere. No JavaScript theme initialization is required.

## Run locally

Build Jetset, then serve the repository root over HTTP:

```sh
bun run build:pages
python3 -m http.server 8000 --bind 127.0.0.1 --directory pages-dist
```

Open `http://127.0.0.1:8000/ui/`. The docs router uses hash mode so nested documentation pages work on static hosting.
