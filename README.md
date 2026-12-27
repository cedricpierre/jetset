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
import { Application, Widget, reactive, Column, Text, Button } from '@jetset/jetset'

class Counter extends Widget {
  count = reactive(0)

  render() {
    return Column([
      Text(this.count),

      Button('Increment')
        .on('click', () => this.count.value++)
    ])
  }
}

new Application(new Counter()).mount('#app')
```

All components are TypeScript objects, but they render genuine browser DOM nodes. `Column` and `Row` are flex containers using different directions. Subclasses forwarding a root widget do not insert an additional wrapper.

## Workspace packages

| Package | API | Workspace dependencies |
| --- | --- | --- |
| `@jetset/core` | `reactive`, `isReactive`, `watch`, `batch` | None |
| `@jetset/dom` | `Widget`, `Application` and DOM types | `@jetset/core` |
| `@jetset/ui` | Built-in widgets such as `Box`, `Column`, `Text` and `Button` | `@jetset/dom` |
| `@jetset/jetset` | All existing public APIs via one import | `@jetset/core`, `@jetset/dom`, `@jetset/ui` |
| `@jetset/store` | Reserved for state management; no implementation or exports yet | None |
| `@jetset/router` | Reserved for routing; no implementation or exports yet | None |

## Try it locally

Requires Node.js 22+ and the pnpm version pinned in `package.json` (available via Corepack). Run these commands from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
pnpm run example:build
python3 -m http.server 8000
```

Open [the counter example](http://localhost:8000/examples/counter/) in your browser. It uses standard TypeScript output and a browser import map for the workspace packages. To build just the library packages, run `pnpm run build`.

## Current functionality

- [x] `reactive()` with the same `.value` API for primitives, arrays and objects
- [x] Deep proxy tracking, `watch()`, `batch()` and effect disposal
- [x] `Widget`, `Application` and explicit mount/unmount lifecycle
- [x] `Box`, `Column`, `Row`, `Text`, `Button`, `Input`, `Image` and `Link`
- [x] Fluent `.tag()`, `.class()`, `.style()`, `.attr()`, `.on()` and `.when()`
- [x] Conditional **unmount/remount**, not CSS hiding
- [x] Reactive expressions and keyed `map()` lists, with DOM-node reuse on reorder
- [x] Custom widget root forwarding
- [x] No third-party runtime dependencies, TypeScript build and Node.js tests
- [ ] Reactive two-way input bindings and form widgets
- [ ] Complete conditional class/array and typed style APIs
- [ ] Robust keyed-item data updates when immutable objects are replaced
- [ ] Optional `Store` persistence, `Router`, named routes and nested navigation
- [ ] SSR, hydration, browser integration tests and a documentation site

## Design boundaries

A normal `Widget` wraps its content in one element (a `div` by default). A custom widget whose `render()` returns another `Widget` forwards that root element instead. A reactive keyed array preserves existing widget instances and their DOM nodes; immutable replacements for the same key require a future data-update contract. DOM events are native `EventListener` callbacks.
