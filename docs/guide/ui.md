# Jetset UI

[Open Jetset UI](https://cedricpierre.github.io/jetset/ui/). It is a component library built on Jetset's native widgets and Router.

## Structure

- Each component is implemented as a Jetset widget class in `ui/components/`.
- Shared colors, typography, spacing and component recipes live in `ui/components/theme.js`.
- The documentation app and its example pages live in `ui/docs/` and are routed with Jetset's `Router` and `RouterView`.
- The docs shell, navigation and examples reuse components from the library itself.

The catalog links to 26 detailed component references and a typography guide. Unwritten reference pages are explicitly marked as pending. The docs are organized by component category, with runnable previews, JavaScript code, constructor options and behavior guidance where available.

The UI components live in this repository; they are not exported by the published `@jetset/jetset` package. In examples, import framework primitives from `@jetset/jetset` (or the local `dist/index.js`) and styled components from the local UI component barrel. See [the documentation authoring guide](../../ui/docs/README.md) to add a reference.

## Run locally

Build Jetset, then serve the repository root over HTTP:

```sh
bun run build
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/ui/`. The docs router uses hash mode so nested documentation pages work on static hosting.
