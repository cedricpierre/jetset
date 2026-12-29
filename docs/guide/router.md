# Routing

Jetset's router is a client-side abstraction over the browser History API. It matches literal and parameterized paths and exposes the current route as reactive state.

```ts
import { Application, Box, RouterLink, Router, RouterView, Text } from '@jetset/jetset'

const router = new Router([
  {
    path: '/',
    name: 'home',
    component: new Text('Home'),
  },
  {
    path: '/projects',
    component: new Box([
      new Text('Projects'),
      new RouterView(),
    ]).style({
      display: 'flex',
      flexDirection: 'column',
    }),
    children: [
      {
        path: ':id',
        name: 'project',
        component: new Text((): string => `Project ${router.current.value.params.id}`),
      },
    ],
  },
])

new Application([
  new RouterLink('Home').to('home'),
  new RouterLink('Project 42').to('project', {
    params: {
      id: 42,
    },
  }),
  new RouterView(),
]).mount('#app')
```

`RouterLink` renders a native anchor and handles only routing. Its `.to()` method preserves modified clicks, targets and downloads. External URLs can use `new Box('External').tag('a').attr('href', 'https://example.com')`; history controls should use native buttons with `router.back()` or `router.forward()`.

Root paths are absolute and nested paths are relative. Named destinations resolve route parameters. The router supports `navigate()`, `href()`, `back()` and `forward()`.

Create one shared router per browser window before mounting. Routed links and views find it automatically. Declare each route's `component` as a widget instance or a widget class with a no-argument constructor. `new RouterView()` displays the matched component or stays empty when no component matches. A `RouterView` inside a route component automatically displays its matched child while the parent stays mounted. Routes without a component can group children without adding an outlet level. Use an empty child path for a default child.

The reactive `router.current` exposes the pathname, search string, hash, params, metadata and matched routes. Call `router.dispose()` to remove browser event subscriptions.

## Route metadata

Declare arbitrary application metadata with `meta` on any route, and access it through `router.current.value.meta`. For nested routes, metadata is shallow-merged from parent to child: child values override parent values with the same key. Routes without metadata inherit their parent's metadata; unmatched locations expose an empty object.

```ts
const router = new Router([
  {
    path: '/products',
    meta: {
      title: 'Products',
      section: 'catalog',
    },
    children: [
      {
        path: ':id',
        name: 'product-detail',
        meta: {
          title: 'Product details',
        },
      },
    ],
  },
])

// At /products/42: { title: 'Product details', section: 'catalog' }
const pageTitle = new Text(() => String(router.current.value.meta.title ?? 'Not found'))
```

The exported `RouteMeta` interface accepts application-defined fields. In TypeScript, narrow unknown metadata values before using them, or augment the interface with your own typed fields.

For direct visits and reloads at nested client-side routes, configure your host to return the application's HTML. Route guards are not implemented.

See the [routing example](https://github.com/cedricpierre/jetset/tree/main/example).
