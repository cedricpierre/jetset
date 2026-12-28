# Routing

Jetset's router is a client-side abstraction over the browser History API. It matches literal and parameterized paths and exposes the current route as reactive state.

```ts
import { Application, Column, Link, Router, RouterView, Text } from '@jetset/jetset'

const router = new Router([
  {
    path: '/',
    name: 'home',
    component: new Text('Home'),
  },
  {
    path: '/projects',
    component: new Column([
      new Text('Projects'),
      new RouterView(),
    ]),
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
  new Link('Home').to('home'),
  new Link('Project 42').to('project', {
    params: {
      id: 42,
    },
  }),
  new RouterView(),
]).mount('#app')
```

Root paths are absolute and nested paths are relative. Named destinations resolve route parameters. The router supports `navigate()`, `href()`, `back()` and `forward()`.

Create one shared router per browser window before mounting. Routed links and views find it automatically. Declare each route's `component` as a widget instance or a widget class with a no-argument constructor. `new RouterView()` displays the matched component or stays empty when no component matches. A `RouterView` inside a route component automatically displays its matched child while the parent stays mounted. Routes without a component can group children without adding an outlet level. Use an empty child path for a default child.

The reactive `router.current` exposes the pathname, search string, hash, params and matched routes. Call `router.dispose()` to remove browser event subscriptions.

For direct visits and reloads at nested client-side routes, configure your host to return the application's HTML. Route guards are not implemented.

See the [routing example](https://github.com/cedricpierre/jetset/tree/main/examples/router).
