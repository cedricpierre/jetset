# Jetset

**Native DOM. Reactive by design.**

Jetset is an experimental, widget-based TypeScript framework for developers and AI coding agents to compose native DOM elements with fine-grained reactivity. It uses no JSX, HTML templates, virtual DOM, or framework-specific compiler.

> **Status: early prototype, not production-ready.** The package is not published to npm.

## Documentation

Explore the [project website](https://cedricpierre.github.io/jetset/) and [Jetset UI](https://cedricpierre.github.io/jetset/ui/), a component library built on Jetset.

Start with the [documentation](docs/index.md) for guided examples, API usage and the development guide.

## Philosophy

- **Everything is a Widget.** Use persistent TypeScript classes with explicit lifecycles.
- **One reactive API.** `reactive(value)` creates writable state and `reactive(getter)` creates a lazy, cached, read-only derived reference. Both expose `.value`.
- **Native DOM.** Browser elements, styles and events are updated directly. No virtual DOM, component render loop or mandatory application build step.
- **Zero external dependencies.** The library uses only JavaScript, the browser DOM and native TypeScript types. Build and development tooling is kept separate.
- **Agent-friendly.** A compact API, standard JavaScript, explicit lifecycles and native DOM make applications straightforward to generate, inspect, edit and test. See the [plain-text agent reference](https://cedricpierre.github.io/jetset/llms.txt).
- **CSS agnostic and interoperable.** Choose any styling approach and integrate native DOM libraries through real elements. Framework-specific components may require an adapter.
- **Composition.** Use `Box`, `Text`, `Button` and your own widget classes.
- **JavaScript syntax.** Use `map()`, ternaries and callbacks instead of template directives.
- **Explicit cleanup.** Conditional widgets are unmounted, event handlers are removed, and reactive subscriptions are disposed.

## Example

```ts
import { Application, Box, Button, reactive, Text, Widget } from '@jetset/jetset'

class Counter extends Widget {
  count = reactive(0)

  override render() {
    return new Box([
      new Text(this.count),

      new Button('Increment').on('click', () => this.count.value++),
    ]).style({
      display: 'flex',
      flexDirection: 'column',
    })
  }
}

new Application(new Counter()).mount('#app')
```

## Reactivity semantics

Jetset tracks primitives, arrays, and plain objects (including nested properties).
Pass a getter to `reactive()` for a cached, read-only derived reference. It tracks its dependencies automatically, invalidates synchronously (including inside `batch()`), and recomputes on demand. Derived arrays also support reactive `.map()`.
Watchers run synchronously after a change; `batch()` groups mutations and deduplicates
pending watchers, including cascading updates. A `watch(source, callback)` tracks only
the source, not incidental reactive reads in the callback. Use the returned disposer
when an observer is no longer needed.

Array length changes, sparse indices, and object key additions/deletions are tracked.
Class instances, native objects such as `Date`, and collections (`Map`, `Set`, etc.)
are treated as opaque values: replace their reactive reference to notify observers.
Read-only non-configurable properties retain their original value to honor JavaScript
Proxy invariants. Write through the reactive proxy or a field binding such as
`state.name.value`; mutations through retained raw objects are not observed.

Failed watcher initialization releases its subscriptions. If an update watcher throws,
the remaining queued watchers are notified before the error is propagated; runaway
circular updates throw rather than looping forever.

## Widgets and native elements

Construct widgets with `new`, for example `new Button('Save')`.

`Widget<E extends HTMLElement = HTMLElement>` is the abstract base class for custom widgets. `Box` is the generic native primitive: it defaults to a div, accepts any tag as its second constructor argument (`new Box(content, tag)`), and adds no classes, styles, or layout. Jetset defines structure and behavior; applications own layout and visual styling via CSS, utility classes or custom widget subclasses.

`Text` and `Output` accept strings and numbers, including reactive values and getters. `Heading(content, level)` renders h1 through h6 (level 1 by default), and `Heading`, `Paragraph`, `Legend`, and `Label` accept composable content. To associate a label with a separate control, use `new Label('Name').attr('for', 'name')` and `new Input('name').id('name')`.

`List` accepts a single `ListItem` or an array of `ListItem` widgets, including a reactive value, expression or mapped reactive array. Use `new List([new ListItem('First')])` for a `<ul>`. Pass `{ ordered: true }` as the second argument for an `<ol>`.

Reactive arrays expose `.value` for standard JavaScript array operations and `.map()` for reactive content. Plain records expose field bindings, so a text widget can subscribe to a single name.

```ts
const users = reactive([
  {
    name: 'Ada',
  },
  {
    name: 'Bob',
  },
])

const column = new Box(users.map((u) => new Text(u.name))).style({
  display: 'flex',
  flexDirection: 'column',
})
new Application(column).mount('#app')

const bob = users.value[1]
if (bob) bob.name = 'Robert'
users.value.push({
  name: 'Cam',
})
users.value.reverse()
```

Renaming Bob updates only his text. Inserting a record creates only its content; reordering existing records moves their DOM nodes. Removing a record unmounts only its content. Without an explicit key, replacing an object mounts new content even when its data ID is the same. TypeScript accepts plain values and bindings for mapped row fields. Use `isReactive(field)` to narrow a field before accessing its `.value`.

### Reactive lists and conditional content

Reactive `.map(factory, key?)` belongs to core. Each subscription maintains a Map of retained entries, identified by object reference or primitive value by default. Duplicate occurrences at their previous index are matched first, then remaining occurrences by identity in order. When used as content, Jetset mounts each result without creating an HTML wrapper.

```ts
new Box([
  new Heading('Users'),
  users.map((u, index) => [
    new Text(() => index.value + 1),
    new Text(u.name),
  ]),
]).style({
  display: 'flex',
  flexDirection: 'column',
})
```

For immutable updates or API refreshes, pass an optional key as the second argument to `.map()`: a source property name or a selector function.

```ts
const products = reactive([
  {
    id: 1,
    name: 'Atlas',
  },
  {
    id: 2,
    name: 'Beacon',
  },
])

const view = new Box(products.map((product) => new Text(product.name), 'id'))
// Equivalent: products.map((product) => new Text(product.name), product => product.id)

products.value = [
  {
    id: 2,
    name: 'Beacon Pro',
  },
  {
    id: 1,
    name: 'Atlas Pro',
  },
]
```

With a stable key, Jetset keeps the existing widgets and DOM nodes for plain records and rebinds their fields to the latest objects. Explicit keys must resolve to unique strings, numbers or symbols (a selector may also return a reactive key). A changed key creates new content; duplicate or invalid keys throw. Native values and class instances retain their native shape and are recreated if replaced with a different value. See [the control flow guide](docs/guide/control-flow.md#preserve-list-identity) for details.

The optional second callback argument is a read-only reactive index. Bind it directly or read `index.value` in a reactive expression. It updates when its item moves, without recreating that item’s widget. Each result can contain several widgets, reactive expressions or nested mappings. A widget instance cannot be mounted twice.

Use native methods such as `users.value.filter()` and `users.value.map()` for ordinary data operations. For derived content, a function such as `() => users.value.filter(...).map(...)` is also supported, but rebuilds the resulting widgets when the expression changes.

For a searchable list that preserves the widgets of matching records, derive a reactive array with `reactive(getter)`:

```ts
const search = reactive('')
const filtered = reactive(() => {
  const query = search.value.toLowerCase()
  return users.value.filter((user) => user.name.toLowerCase().includes(query))
})

new Box([
  new Input('search', search, 'search').attr('aria-label', 'Search users'),
  filtered.map((user) => new Text(user.name)),
]).style({
  display: 'flex',
  flexDirection: 'column',
})
```

The derived reference tracks both the search and the source collection, and caches the result shared by all consumers. The mapped result retains widgets for records that remain matched; removed results are unmounted. See [reactive filtering and search](docs/guide/control-flow.md#reactive-filtering-and-search) for details.

`when()` creates conditional content from a boolean, a reactive boolean or a predicate. A factory is evaluated only when its branch is selected. The optional third argument supplies fallback content.

```ts
const ready = reactive(false)

new Box([
  when(
    ready,
    () => new Text('Ready'),
    () => new Text('Loading'),
  ),
  when(
    () => users.value.length > 0,
    users.map((u) => new Text(u.name)),
  ),
]).style({
  display: 'flex',
  flexDirection: 'column',
})
```

Without a fallback, the false branch has no content. Use a factory to avoid constructing the widget until the condition is true. Conditional content adds no HTML wrapper.

The read-only `.element` getter returns `E | undefined`: native widgets create a detached DOM element during construction when a document is available and retain it across unmount/remount; the getter exposes it only while mounted. A custom widget whose `render()` returns a widget forwards its root without adding a wrapper.

Built-in and custom widgets share `.class()`, `.style()`, `.attr()`, `.data()`, and `.on()`. Use `.class()` for CSS or Tailwind utility classes and `.style()` for native CSS properties. Modifiers such as `.attr('disabled', true)` on form controls and `.to()` on router links return the concrete widget, including when chained on a subclass.

Use native HTML names with `.attr()`. JavaScript booleans set or remove standard boolean attributes; other values are serialized as strings and nullish values remove the attribute. Live form state still uses constructor bindings. Redundant native-attribute aliases were removed; use `.attr('placeholder', 'Name')`, `.attr('disabled', flag)`, `.attr('readonly', true)`, and other HTML names directly.

`.class()` accepts space-separated strings, nested arrays, and objects that map class names to conditions. Pass a reactive value directly, or pass a function for a condition derived from reactive state. For example, `{ active: selected }` and `{ active: () => status.value === 'ready' }` update when their dependencies change. A comparison passed directly, such as `{ active: status.value === 'ready' }`, is evaluated only once. Boolean entries in arrays are ignored.

`.style()` accepts a style object or nested arrays of style objects. When a widget declares the same property more than once, the last declaration wins. Use camelCase CSS property names or custom properties (`--name`). TypeScript derives property names from the native DOM library, without third-party types. CSS keyword and syntax validation is left to the browser. Use explicit units for lengths (for example, `'2px'`), with `0` and unitless values such as `opacity: 0.6` allowed as numbers. Individual values can be reactive, and `null` or `undefined` removes the inline property.

```ts
import { Box, reactive } from '@jetset/jetset'

const selected = reactive(false)

const card = new Box('Featured')
  .class([
    'card',
    {
      'is-selected': selected,
    },
  ])
  .style({
    borderWidth: '2px',
    opacity: () => (selected.value ? 1 : 0.6),
  })
```

Use `.data('variant', 'danger')` to set `data-variant="danger"` for a CSS selector such as `[data-variant="danger"]`. Use kebab-case names without the `data-` prefix. `.data()` accepts reactive values and expressions; values are stringified and `undefined` removes the dataset entry.

```ts
import { Button, Widget } from '@jetset/jetset'

class PrimaryButton extends Button {
  constructor(label: string) {
    super(label)
    this.class('btn-primary')
  }
}

class Canvas extends Widget<HTMLCanvasElement> {
  constructor() {
    super([], 'canvas')
  }
}
```

When a widget narrows its native element type, supply a compatible tag to `super(content, tag)`. The tag is fixed at construction. When a composing widget explicitly declares a tag, a forwarded root must match it. To implement a custom reactive property modifier, subclasses can use the protected `.bind(value, (element, next) => …)` method; it uses the same mount and cleanup lifecycle as built-in modifiers.

Literal modifiers are written directly to native elements (including resource attributes), and are not replayed on remount. Reactive bindings subscribe only while mounted; for duplicate attribute or style declarations, the last declaration replaces the previous binding. Composites apply modifiers when their rendered root becomes available.

For two-way bindings, pass `{ event, read }` as the third argument. On that event, `read(element)` updates the source if it is a reactive ref.

## Tables

Compose a `Table` from native table sections. A section accepts one `TableRow` or an array of rows, including a reactive value or function. Each row accepts `TableCell` and `TableHeaderCell` widgets. Cells can contain text or widgets.

```ts
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '@jetset/jetset'

const table = new Table([
  new TableHead(new TableRow(new TableHeaderCell('Name').attr('scope', 'col'))),
  new TableBody(new TableRow(new TableCell('Ada'))),
])
```

Use `TableCaption` for a text caption and `TableFoot` for footer rows. `TableColumnGroup` contains `TableColumn` widgets, which render as `<col>` elements for column-wide settings. Use `TableCell` to display a value.

## Native forms and bindings

```ts
import { Application, Button, Checkbox, Form, Input, Label, reactive } from '@jetset/jetset'

const email = reactive('')
const remember = reactive(false)
const loading = reactive(false)

const form = new Form([
  new Label('Email address').attr('for', 'email'),
  new Input('email', email)
    .id('email')
    .attr('type', 'email')
    .attr('autocomplete', 'email')
    .attr('placeholder', 'Email address')
    .attr('required', true),
  new Checkbox(remember).attr('name', 'remember').attr('aria-label', 'Remember me'),
  new Button('Sign in').attr('type', 'submit').attr('disabled', () => loading.value),
]).on('submit', (event) => {
  event.preventDefault()
  console.log(email.value, remember.value)
})

new Application(form).mount('#app')
```

`Input` synchronizes a `Reactive<string>` with the native `value` property and writes back on `input`. A `number` input still binds a string; convert it when you need to do arithmetic. For a `file` input, leave the value unset and read the selected files via `FormData` on submit or the element's `files` property on `change`.

`Checkbox` synchronizes a `Reactive<boolean>` with `checked`. `Radio` buttons with the same name can share one reactive selection. Both write back on `change`. Static values, expressions and read-only derived references initialize or update the DOM without writing back. `Form` uses normal browser submission and validation; handle `submit` explicitly when you need to prevent navigation. Native form resets do not synchronize back to reactive state.

Compose select options using native widgets, including reactive mappings:

```ts
import { Option, Select, reactive } from '@jetset/jetset'

const countries = reactive([
  {
    code: 'BE',
    name: 'Belgium',
  },
])
const country = reactive('BE')
const select = new Select(
  'country',
  countries.map((c) => new Option(c.name, c.code)),
  country,
)
```

The selection is reapplied after options mount and, for bound selections, after native option mutations. A multiple select binds an array of strings. See the [forms guide](docs/guide/forms.md) for details.

Try the [interactive two-way binding example](#try-it-locally): edit the fields to update reactive state, or click **Charger un profil** to update that state from code.

## Video

`Video` uses native playback controls by default. Set a poster and preload mode, and provide WebVTT tracks for captions:

```ts
import { Track, Video } from '@jetset/jetset'

const video = new Video('/demo.mp4', [
  new Track('/demo.en.vtt')
    .attr('kind', 'captions')
    .attr('srclang', 'en')
    .attr('label', 'English')
    .attr('default', true),
])
  .attr('poster', '/demo.jpg')
  .attr('preload', 'metadata')
```

`Audio`, `Video`, `Picture`, `Source` and `Track` compose native media elements. Provide the application's design through CSS; native media controls are enabled by default and can be disabled with `.attr('controls', false)`.

## Shared state and persistence

```ts
import { Store } from '@jetset/jetset'

const preferences = new Store(
  {
    compact: false,
  },
  {
    key: 'preferences',
    storage: localStorage,
  },
)

preferences.update((state) => {
  state.compact = true
})
```

Read `preferences.state.value` in a reactive expression, mutate it directly, or replace it. `update()` batches related mutations. Without a storage adapter the store is entirely in memory. Persistence restores JSON at construction and writes when the serialized state changes. Supply `decode` to validate or migrate saved data and `onError` to report storage or serialization errors. A failed restore falls back to the initial state. Call `dispose()` to stop persistence while keeping the reactive state usable. Persistence is synchronous and does not synchronize across tabs.

The [ERP example](example/) shows how separate routed widgets share a store and restore mock business records from `localStorage` on reload.

## Routing

```ts
import { Box, Button, Router, RouterLink, Text } from '@jetset/jetset'

const router = new Router([
  {
    path: '/',
    name: 'home',
  },
  {
    path: '/projects',
    children: [
      {
        path: ':id',
        name: 'project',
      },
    ],
  },
])

const view = new Box([
  new RouterLink('Open project').to('project', {
    params: {
      id: 42,
    },
  }),
  new Button('Back').on('click', () => router.back()),
  new Button('Forward').on('click', () => router.forward()),
  new Text(() => {
    const route = router.current.value
    if (route.name === 'project') return `Project ${route.params.id}`
    if (route.name === 'home') return 'Home'
    return route.matched.length ? 'Projects' : 'Not found'
  }),
]).style({
  display: 'flex',
  flexDirection: 'column',
})
```

The router synchronizes `current.value` with browser history. Use `navigate(path)` or a named destination, pass `{ replace: true }` to replace the current entry, and use `href()` to generate a same-origin URL. Nested routes expose their parent-to-child chain through `matched`. Optional route `meta` values are exposed as `router.current.value.meta`, shallow-merged from parent to child. Paths support literal segments and `:param` segments; unmatched paths return an empty chain. Use widget composition to render that chain or any fallback. Call `dispose()` when the router is no longer needed. History mode is the default; set `basePath` for a subdirectory and `mode: 'hash'` for static hosts that cannot rewrite nested paths. See the [deployment and URL modes guide](docs/guide/router.md#deployment-and-url-modes).

Create the router before mounting widgets. `RouterLink` belongs to the router module and uses the active router for `.to(name, { params, search, hash, replace })`. Named links have a real href, preserving modified clicks, copy-link and open-in-new-tab. Use native buttons with `router.back()` or `router.forward()` for history actions. External links can be ordinary anchors: `new Box('Website', 'a').attr('href', 'https://example.com')`.

## Library modules

All public APIs are available from `@jetset/jetset`. The source is organized into five modules:

| Module  | API                                                                       |
| ------- | ------------------------------------------------------------------------- |
| Core    | `reactive`, `isReactive`, `isWritableReactive`, `watch`, `batch`, `when`  |
| DOM     | `Widget`, `Application`, and DOM types                                    |
| Widgets | Native widget classes for forms, tables, media, and navigation            |
| Store   | Shared reactive state and optional JSON persistence                       |
| Router  | Browser history, named routes, path parameters, RouterLink and RouterView |

## Try it locally

Use Bun `1.2.15` (the version pinned in `package.json`) and Python 3 for the local static server. Run these commands from the repository root:

```sh
bun install --frozen-lockfile
bun run build
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the [JavaScript example](http://127.0.0.1:8000/example/) in your browser. The mock ERP demonstrates a dashboard, inventory adjustments, customers and multi-line sales orders. Create an order to reserve available stock; confirm, ship or cancel it to see the shared state and dashboard update. All prices are integer cents, and data is fictitious and saved locally. Reset the sample data under Settings. The example uses hash routing (for example `/example/#/products/P1`), so bookmarks and reloads work on static hosting.

## GitHub Pages

Build and preview the complete static website:

```sh
bun run build:pages
python3 -m http.server 8000 --bind 127.0.0.1 --directory pages-dist
```

Open [the homepage](http://127.0.0.1:8000/), [Jetset UI](http://127.0.0.1:8000/ui/) and [the ERP example](http://127.0.0.1:8000/example/). The homepage includes a complete interactive task manager with the exact source files (`index.html`, `app.js`, `styles.css`) available to view, copy and download. Jetset UI is a token-driven component library and documentation app built from Jetset widgets; its docs use Jetset Router and the components they describe. The separate ERP demo uses the same Jetset bundle. All application assets and routes use project-relative URLs.

The Pages workflow validates and assembles the site on pull requests, then deploys it on pushes to `main` or manual runs on `main`. Enable **Settings → Pages → Build and deployment → Source → GitHub Actions** once in the repository. No built assets need to be committed.

## Development commands

| Command                         | Purpose                                                          |
| ------------------------------- | ---------------------------------------------------------------- |
| `bun install --frozen-lockfile` | Install the pinned dependencies from `bun.lock`                  |
| `bun run build`                 | Bundle the library and emit TypeScript declarations              |
| `bun test`                      | Run the library unit tests                                       |
| `bun run typecheck`             | Type-check TypeScript source and tests                           |
| `bun run lint`                  | Run Biome linting and import organization                        |
| `bun run format`                | Format the repository with Biome                                 |
| `bun run format:check`          | Verify formatting without changing files                         |
| `bun run check`                 | Run tests, formatting checks, linting, type-checking, and builds |

Tests live in `packages/<module>/tests/*.test.ts` and run without a browser. DOM tests use a test double.
Run the core reactivity suite with `bun run test:reactivity` (or `bun test packages/core/tests`).

## Repository structure and distribution

Core has no DOM dependency and contains the Proxy-based reactivity engine. The DOM module owns the generic widget, DOM rendering, modifiers, and lifecycle. Widgets contains style-neutral native primitives and depends only on DOM and core. Store depends on core; Router depends on core and DOM, not Widgets. The public entry point aggregates all five modules.

Bun bundles `packages/index.ts` into `dist/index.js` with a source map. TypeScript emits `dist/index.d.ts` and the declarations it references. The bundle is standard ESM with no runtime dependencies. To create a local npm archive, run `bun run build`, then `npm pack` (the `prepack` hook also rebuilds the distribution).

Biome handles formatting, linting, and import organization. Bun builds JavaScript; TypeScript checks types and emits declarations.

## Current functionality

- [x] `reactive()` with the same `.value` API for primitives, arrays and objects
- [x] Deep proxy tracking, lazy derived references, `watch()`, `batch()` and effect disposal
- [x] `Widget`, `Application` and explicit mount/unmount lifecycle
- [x] Native widgets for text, semantic structure, lists, forms, tables, navigation, and media
- [x] Fluent `.class()`, `.style()`, `.attr()`, `.data()`, and `.on()`
- [x] Two-way input and checkbox bindings
- [x] Conditional **unmount/remount**, not CSS hiding
- [x] Reactive array mappings that reuse content and DOM nodes by item identity or optional keys
- [x] Custom widget root forwarding
- [x] No third-party runtime dependencies and a single ESM distribution
- [x] Shared `Store` with optional persistence and browser `Router` with named and nested routes
- [x] Conditional class arrays and maps, and typed CSS styles
- [x] Markdown documentation and usage guides
- [ ] SSR, hydration and a generated documentation site

## Design boundaries

A normal `Widget` wraps its content in one element (a `div` by default). Use standalone `when(condition, () => new MyWidget())` as content to conditionally mount a widget. A forwarded root must produce an element when mounted. Reactive changes update the DOM directly without rerunning `render()`; a remount of a composing widget calls `render()` again, while native widgets retain their own DOM elements. DOM events are passed through as native events.
