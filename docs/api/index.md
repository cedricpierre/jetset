# API overview

All public exports are available through the `@jetset/jetset` entry point.

This overview links to the usage guides. A full reference generated from TypeScript exports and documentation comments can be added later.

| Module  | Main exports                                                          | Guide                                                     |
| ------- | --------------------------------------------------------------------- | --------------------------------------------------------- |
| Core    | `reactive`, `isReactive`, `watch`, `batch`                            | [Reactivity](../guide/reactivity.md)                      |
| Core    | `reactive(array).map`, `when`                                         | [Lists and conditional content](../guide/control-flow.md) |
| DOM     | `Widget`, `Application`, content and value types                      | [Widgets](../guide/widgets.md)                            |
| Widgets | `Box`, `Column`, `Row`, `Text`, `Heading`, `List` and native controls | [Widgets](../guide/widgets.md)                            |
| Widgets | `Form`, `Input`, `Checkbox`, `Radio`, `Button`                        | [Forms](../guide/forms.md)                                |
| Store   | `Store` and storage types                                             | [Shared state](../guide/store.md)                         |
| Router  | `Router`, `RouterLink`, `RouterView`, route and destination types     | [Routing](../guide/router.md)                             |

## Source entry points

The [public entry point](https://github.com/cedricpierre/jetset/blob/main/packages/index.ts) exports all modules. For exact TypeScript signatures, see the [core](https://github.com/cedricpierre/jetset/blob/main/packages/core/src/index.ts), [DOM](https://github.com/cedricpierre/jetset/blob/main/packages/dom/src/index.ts), [Widgets](https://github.com/cedricpierre/jetset/blob/main/packages/widgets/src/index.ts), [store](https://github.com/cedricpierre/jetset/blob/main/packages/store/src/index.ts) and [router](https://github.com/cedricpierre/jetset/blob/main/packages/router/src/index.ts) entry points.
