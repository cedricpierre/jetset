# Jetset

**Build interfaces, not markup.**

Jetset is an experimental widget-based TypeScript framework that composes native DOM elements with fine-grained reactivity. No JSX, HTML templates, virtual DOM or framework-specific compiler.

> **Status: early prototype, not production-ready.** This repository is private and not published as an npm package.

## Philosophy

- **Everything is a Widget.** Use persistent TypeScript classes with explicit lifecycles.
- **One reactive API.** `reactive(value)` always exposes `.value`, even for objects and arrays.
- **Native DOM.** Browser elements, styles and events are updated directly.
- **Composition.** Use `Box`, `Column`, `Row`, `Text`, `Button` and your own widget classes.
- **JavaScript syntax.** Use `map()`, ternaries and callbacks instead of template directives.
- **Explicit cleanup.** Conditional widgets are unmounted, event handlers are removed, and reactive subscriptions are disposed.

## Example

```ts
import { reactive } from '@jetset/core'
import { Application, Widget } from '@jetset/dom'
import { Button, Column, Text } from '@jetset/ui'

class Counter extends Widget {
  count = reactive(0)

  override render() {
    return new Column([
      new Text(this.count),

      new Button('Increment').on('click', () => this.count.value++),
    ])
  }
}

new Application(new Counter()).mount('#app')
```

## Widgets and native elements

Construct all widgets with `new`. This is a breaking change: replace factory calls such as `Button('Save')` with `new Button('Save')`. The packages don't provide callable versions of the classes.

`Widget<E extends HTMLElement = HTMLElement>` owns its native element. The read-only `.element` getter returns `E | undefined`: no DOM is created until mount, and unmounting clears the getter. `Box` owns an `HTMLDivElement`; `Row` and `Column` extend `Box` and set their CSS flex direction on that same element. A custom widget whose `render()` returns a widget forwards its root without adding a wrapper.

Built-in and custom widgets share `.tag()`, `.class()`, `.style()`, `.attr()`, `.on()`, `.when()` and `.key()`. Use `.class()` for CSS or Tailwind utility classes and `.style()` for native CSS properties. Modifiers such as `.disabled()` on form controls and `.href()` on links return the concrete widget, including when chained on a subclass.

```ts
import { Widget } from '@jetset/dom'
import { Button } from '@jetset/ui'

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

When a widget narrows its native element type, supply a compatible tag to `super(content, tag)`. `.tag()` remains available before mounting, with the same type constraint. When a composing widget explicitly declares a tag, a forwarded root must match it. To implement a custom reactive property modifier, subclasses can use the protected `.bind(value, (element, next) => …)` method; it uses the same mount and cleanup lifecycle as built-in modifiers.

## Native forms and bindings

```ts
import { reactive } from '@jetset/core'
import { Application } from '@jetset/dom'
import { Button, Checkbox, Form, Input } from '@jetset/ui'

const email = reactive('')
const remember = reactive(false)
const loading = reactive(false)

const form = new Form([
  new Input(email)
    .type('email')
    .name('email')
    .autocomplete('email')
    .placeholder('Email address')
    .attr('aria-label', 'Email address')
    .required(),
  new Checkbox(remember).name('remember').attr('aria-label', 'Remember me'),
  new Button('Sign in').type('submit').disabled(() => loading.value),
]).on('submit', (event) => {
  event.preventDefault()
  console.log(email.value, remember.value)
})

new Application(form).mount('#app')
```

`Input` synchronizes a `Reactive<string>` with the native `value` property and writes back on `input`. `Checkbox` synchronizes a `Reactive<boolean>` with `checked` and writes back on `change`. Static values and expressions initialize or update the DOM without writing back. `Form` uses normal browser submission and validation; handle `submit` explicitly when you need to prevent navigation. The bindings do not manage file selection, radio groups, or synchronize native form resets back to state.

## Shared state and persistence

```ts
import { Store } from '@jetset/store'

const preferences = new Store({ compact: false }, { key: 'preferences', storage: localStorage })

preferences.update((state) => {
  state.compact = true
})
```

Read `preferences.state.value` in a reactive expression, mutate it directly, or replace it. `update()` batches related mutations. Without a storage adapter the store is entirely in memory. Persistence restores JSON at construction and writes when the serialized state changes. Supply `decode` to validate or migrate saved data and `onError` to report storage or serialization errors. A failed restore falls back to the initial state. Call `dispose()` to stop persistence while keeping the reactive state usable. Persistence is synchronous and does not synchronize across tabs.

## Routing

```ts
import { Router } from '@jetset/router'
import { Column, Link, Text } from '@jetset/ui'

const router = new Router([
  { path: '/', name: 'home' },
  { path: '/projects', children: [{ path: ':id', name: 'project' }] },
])

const view = new Column([
  new Link('Open project', router).to('project', { params: { id: 42 } }),
  new Link('Back', router).back(),
  new Link('Forward', router).forward(),
  new Text(() => {
    const route = router.current.value
    if (route.name === 'project') return `Project ${route.params.id}`
    if (route.name === 'home') return 'Home'
    return route.matched.length ? 'Projects' : 'Not found'
  }),
])
```

The router synchronizes `current.value` with browser history. Use `navigate(path)` or a named destination, pass `{ replace: true }` to replace the current entry, and use `href()` to generate a same-origin URL. Nested routes expose their parent-to-child chain through `matched`. Paths support literal segments and `:param` segments; unmatched paths return an empty chain. Use widget composition to render that chain or any fallback. Call `dispose()` when the router is no longer needed. For direct links and reloads, configure the host to serve the app HTML at client-side routes.

Pass the router to `Link` to use `.to(name, { params, search, hash, replace })`, `.back()` or `.forward()`. Named links have a real `href`, so copy-link and open-in-new-tab still work. History controls are keyboard-operable buttons for accessibility. Ordinary links such as `new Link('Website').href('https://example.com')` keep native navigation.

## Workspace packages

| Package          | API                                                               | Workspace dependencies                          |
| ---------------- | ----------------------------------------------------------------- | ----------------------------------------------- |
| `@jetset/core`   | `reactive`, `isReactive`, `watch`, `batch`                        | None                                            |
| `@jetset/dom`    | `Widget`, `Application` and DOM types                             | `@jetset/core`                                  |
| `@jetset/ui`     | Native widget classes, including router-aware `Link`              | `@jetset/core`, `@jetset/dom`, `@jetset/router` |
| `@jetset/store`  | Shared reactive state and optional JSON persistence               | `@jetset/core`                                  |
| `@jetset/router` | Browser history, named routes, path parameters and nested matches | `@jetset/core`                                  |

## Try it locally

Requires Bun `1.2.15`, pinned by `packageManager` and `engines`. Run these commands from the repository root:

```sh
bun install --frozen-lockfile
bun run check
bun run dev
python3 -m http.server 8000
```

Open the [counter example](http://localhost:8000/examples/counter/) or the [router example](http://localhost:8000/examples/router/) in your browser. The router example demonstrates named links, a nested project detail route, and browser history. The static server works when navigating from the example's home page. To reload or open a nested URL directly, configure the host to serve `examples/router/index.html` for unmatched paths under `/examples/router/`.

`bun run dev` builds the files; the optional static server is only for manual browser viewing. Bun is only used for development; emitted packages are standard ESM JavaScript and have no Bun runtime dependency.

## Development commands

| Command                | Purpose                                                         |
| ---------------------- | --------------------------------------------------------------- |
| `bun install`          | Install the pinned Bun workspace from `bun.lock`                |
| `bun run dev`          | Build packages and examples for local development               |
| `bun run build`        | Build packages in dependency order and compile examples         |
| `bun run typecheck`    | Type-check package source and examples                          |
| `bun run lint`         | Run Biome linting and import organization                       |
| `bun run format`       | Format the repository with Biome                                |
| `bun run format:check` | Verify formatting without changing files                        |
| `bun run check`        | Run formatting verification, linting, type-checking, and builds |

Automated tests are currently not included in this repository. The example can be opened with any static file server after `bun run dev`.

## Repository structure and distribution

`@jetset/core` has no DOM dependency and contains the Proxy-based reactivity engine. `@jetset/dom` owns the generic widget, DOM rendering, modifiers, and lifecycle. `@jetset/ui` contains one native widget class per source file. The store and router depend only on core; neither depends on widgets or on the other package.

The workspace uses explicit, one-way dependencies. The widget package uses DOM and Router, and both depend on core. Each package builds separately with TypeScript into its own `dist` directory and exports standard ESM plus declarations, source maps, and declaration maps. There is no umbrella package and no bundler. Consumers can use npm, pnpm, Yarn, Bun, Node.js, Vite, or another compatible ESM toolchain.

Biome is the sole formatter, linter, and import organizer. TypeScript remains the compiler and Bun is the development runtime, package manager, workspace runner, and unit test runner. No browser automation framework is required.

## Current functionality

- [x] `reactive()` with the same `.value` API for primitives, arrays and objects
- [x] Deep proxy tracking, `watch()`, `batch()` and effect disposal
- [x] `Widget`, `Application` and explicit mount/unmount lifecycle
- [x] `Box`, `Column`, `Row`, `Text`, `Button`, `Input`, `Checkbox`, `Image`, `Link` and `Form` classes
- [x] Fluent `.tag()`, `.class()`, `.style()`, `.attr()`, `.on()`, `.when()` and `.key()`
- [x] Two-way input and checkbox bindings
- [x] Conditional **unmount/remount**, not CSS hiding
- [x] Reactive expressions and keyed `map()` lists, with DOM-node reuse on reorder
- [x] Custom widget root forwarding
- [x] No third-party runtime dependencies and standard TypeScript builds
- [x] Shared `Store` with optional persistence and browser `Router` with named and nested routes
- [ ] Complete conditional class/array and typed style APIs
- [ ] Robust keyed-item data updates when immutable objects are replaced
- [ ] SSR, hydration and a documentation site

## Design boundaries

A normal `Widget` wraps its content in one element (a `div` by default). When forwarding a root, attach `.when()` to the composing widget or to a nested child: the forwarded widget must produce an element when mounted. Reactive changes update the DOM directly without rerunning `render()`; a remount calls `render()` again. A reactive keyed array preserves existing widget instances and their DOM nodes; immutable replacements for the same key require a future data-update contract. DOM events are passed through as native events.
