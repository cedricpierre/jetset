# Jetset documentation

Build interfaces with TypeScript classes, native browser elements and fine-grained reactivity.

Jetset is an experimental client-side framework. It has no JSX, template compiler or virtual DOM. The package is not published to npm yet.

## Start here

- [Jetset UI](guide/ui.md) introduces the component library built on Jetset.

- [Getting started](guide/getting-started.md) covers local setup and a first application.
- [Widgets and composition](guide/widgets.md) explains rendering, modifiers and lifecycle.
- [Reactivity](guide/reactivity.md) explains values, property bindings, observers and batching.
- [Lists and conditional content](guide/control-flow.md) explains reactive `.map()` and `when()`.
- [Forms and bindings](guide/forms.md) covers native controls and two-way bindings.
- [Shared state](guide/store.md) covers stores and persistence.
- [Routing](guide/router.md) covers browser navigation and named routes.
- [API overview](api/index.md) maps the public modules.
- [Development](development.md) describes the source architecture and contribution workflow.
- [Architecture](architecture.md), [engineering principles](design-principles.md) and [decisions](decisions.md) define engineering conventions.
- [Anti-patterns](anti-patterns.md) and [engineering audit / CI roadmap](engineering-audit.md) guide review and validation.

## Documentation status

These guides describe the current public API. The framework is still evolving. Server-side rendering, hydration and automated route outlets are outside its current scope.
