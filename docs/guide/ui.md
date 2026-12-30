# Jetset UI

[Open Jetset UI](https://cedricpierre.github.io/jetset/ui/). It is a component library built on Jetset's native widgets and Router.

## Structure

- Each component is implemented as a Jetset widget class in `ui/components/`.
- Shared colors, typography, spacing and component recipes live in `ui/components/theme.js`.
- The documentation app and its example pages live in `ui/docs/` and are routed with Jetset's `Router` and `RouterView`.
- The docs shell, navigation and examples reuse components from the library itself.

The current docs app is an initial sample covering the component catalog, Button, Input, Alert and Typography. It is not yet a full one-page-per-component reference.

## Run locally

Build Jetset, then serve the repository root over HTTP:

```sh
bun run build
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/ui/`. The docs router uses hash mode so nested documentation pages work on static hosting.
