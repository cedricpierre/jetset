# Jetset Builder

[Open Builder](https://cedricpierre.github.io/jetset/builder/). It is a visual editor built with Jetset itself, not another runtime or a proprietary template language.

## Project structure

- **App layout** is the shared root. It contains exactly one RouterView for the active page and can contain reusable navigation or other persistent widgets.
- **Routes** have a unique name, a path and an optional parent. Each route owns a Box-based widget tree. Root paths are absolute; child paths are relative (an empty child path denotes an index page). A parent with child routes needs a RouterView; Builder inserts it automatically when necessary.
- **Reusable widgets** are definitions rather than copied trees. Create a definition, or select a non-root widget and choose Create reusable widget. Insert it with the plus button beside its name, or drag it onto a canvas. Editing its definition updates every instance. Independent instances have independent local reactive state.
- **RouterLink** selects a named destination and its parameters. Route references survive renaming. RouteParam displays a current route parameter in Preview. RouterView indicates the outlet in Design mode.

Builder rejects ambiguous routes, circular route/widget references, and deletion of definitions or routes that still have references. You can undo/redo project edits. Existing saved single-page designs are migrated to a home page under a shared outlet.

## Preview

Choose a route and parameter values, then switch to Preview. The app mounts in a separate iframe with its own real Jetset Router, so it can navigate without replacing Builder's editing route. Preview uses hash routing independently of the export setting. The back and forward buttons are bounded to the preview's navigation.

## Export

The Code panel supports multi-file or single-file JavaScript export. Download ZIP includes `index.html`, the JavaScript files and `jetset.js` (the prebuilt ES module). Unzip and serve the directory over HTTP. Hash mode is ready for static hosting. History mode requires server fallback to index.html and an HTML base URL matching the deployment directory; exported HTML defaults to root deployment.

The generated source uses standard Widget classes, Router, RouterView and RouterLink. You can edit it outside Builder without any Builder runtime. Custom constructor properties and visual bindings to arbitrary shared stores are not implemented yet.
