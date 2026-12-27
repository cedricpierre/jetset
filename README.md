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

## Workspace packages

| Package          | API                                                             | Workspace dependencies        |
| ---------------- | --------------------------------------------------------------- | ----------------------------- |
| `@jetset/core`   | `reactive`, `isReactive`, `watch`, `batch`                      | None                          |
| `@jetset/dom`    | `Widget`, `Application` and DOM types                           | `@jetset/core`                |
| `@jetset/ui`     | Native widget classes, including `Input`, `Checkbox` and `Form` | `@jetset/core`, `@jetset/dom` |
| `@jetset/store`  | Reserved for state management; no implementation or exports yet | None                          |
| `@jetset/router` | Reserved for routing; no implementation or exports yet          | None                          |

## Try it locally

Requires Bun `1.2.15`, pinned by `packageManager` and `engines`. Run these commands from the repository root:

```sh
bun install --frozen-lockfile
bun run check
bun run dev
python3 -m http.server 8000
```

Open [the counter example](http://localhost:8000/examples/counter/) in your browser. `bun run dev` builds the files; the optional static server is only for manual browser viewing. Bun is only used for development; emitted packages are standard ESM JavaScript and have no Bun runtime dependency.

## Development commands

| Command                | Purpose                                                             |
| ---------------------- | ------------------------------------------------------------------- |
| `bun install`          | Install the pinned Bun workspace from `bun.lock`                    |
| `bun run dev`          | Build packages and examples for local development                   |
| `bun run build`        | Build packages in dependency order and compile examples             |
| `bun run typecheck`    | Type-check source, examples, and public type assertions             |
| `bun run lint`         | Run Biome linting and import organization                           |
| `bun run format`       | Format the repository with Biome                                    |
| `bun run format:check` | Verify formatting without changing files                            |
| `bun run test`         | Build and run Bun unit tests                                        |
| `bun run check`        | Run formatting verification, linting, type-checking, and unit tests |

Unit tests live beside their owning packages under `packages/*/tests` and run directly as TypeScript through Bun. Browser integration testing is intentionally not part of this repository's tooling; the example can be opened with any static file server after `bun run dev`.

## Repository structure and distribution

`@jetset/core` has no DOM dependency and contains the Proxy-based reactivity engine. `@jetset/dom` owns the generic widget, DOM rendering, modifiers, and lifecycle. `@jetset/ui` contains one native widget class per source file. `@jetset/store` and `@jetset/router` are intentionally empty public packages until their APIs are designed; they do not contain placeholder implementations.

The workspace uses explicit, one-way dependencies: `ui → dom → core`. Each package builds separately with TypeScript into its own `dist` directory and exports standard ESM plus declarations, source maps, and declaration maps. There is no umbrella package and no bundler. Consumers can use npm, pnpm, Yarn, Bun, Node.js, Vite, or another compatible ESM toolchain.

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
- [x] No third-party runtime dependencies, TypeScript build and Node.js tests
- [ ] Complete conditional class/array and typed style APIs
- [ ] Robust keyed-item data updates when immutable objects are replaced
- [ ] Optional `Store` persistence, `Router`, named routes and nested navigation
- [ ] SSR, hydration, browser integration tests and a documentation site

## Design boundaries

A normal `Widget` wraps its content in one element (a `div` by default). When forwarding a root, attach `.when()` to the composing widget or to a nested child: the forwarded widget must produce an element when mounted. Reactive changes update the DOM directly without rerunning `render()`; a remount calls `render()` again. A reactive keyed array preserves existing widget instances and their DOM nodes; immutable replacements for the same key require a future data-update contract. DOM events are passed through as native events.
