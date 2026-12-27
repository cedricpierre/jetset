# Routing

Jetset's router is a client-side abstraction over the browser History API. It matches literal and parameterized paths and exposes the current route as reactive state.

```ts
import { Column, Link, Router, Text } from '@jetset/jetset'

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

const view = new Column([
  new Link('Home', router).to('home'),
  new Link('Project 42', router).to('project', {
    params: {
      id: 42,
    },
  }),
  new Text(() => {
    const route = router.current.value
    if (route.name === 'project') return `Project ${route.params.id}`
    if (route.name === 'home') return 'Home'
    return route.matched.length ? 'Projects' : 'Not found'
  }),
])
```

Root paths are absolute and nested paths are relative. Named destinations resolve route parameters. The router supports `navigate()`, `href()`, `back()` and `forward()`. Pass a router to a Link to generate native links.

The current route exposes a pathname, search string, hash, params and matched routes. Rendering route content remains the application's responsibility. Call `router.dispose()` to remove browser event subscriptions.

For direct visits and reloads at nested client-side routes, configure your host to return the application's HTML. Route guards and automatic outlets are not implemented.

See the [routing example](https://github.com/cedricpierre/jetset/tree/main/examples/router).
