import { afterEach, expect, test } from 'bun:test'
import { watch } from '../../core/src/index.js'
import { type Route, Router, type RouterOptions } from '../src/index.js'

function createBrowser(path = '/') {
  const events = new EventTarget()
  const location = {
    href: new URL(path, 'https://example.test').href,
  } as Location
  const entries = [
    location.href,
  ]
  let index = 0

  const history = {
    pushState(_state: unknown, _unused: string, href: string) {
      entries.splice(index + 1)
      entries.push(href)
      index++
      location.href = href
    },
    replaceState(_state: unknown, _unused: string, href: string) {
      entries[index] = href
      location.href = href
    },
    back() {
      const previous = entries[index - 1]
      if (previous === undefined) return
      index--
      location.href = previous
      events.dispatchEvent(new Event('popstate'))
    },
    forward() {
      const next = entries[index + 1]
      if (next === undefined) return
      index++
      location.href = next
      events.dispatchEvent(new Event('popstate'))
    },
  } as History

  return Object.assign(events, {
    location,
    history,
  })
}

const routers: Router[] = []

function setup(routes: readonly Route[], path = '/', options?: Omit<RouterOptions, 'browser'>) {
  const browser = createBrowser(path)
  const router = options
    ? new Router(routes, {
        ...options,
        browser,
      })
    : new Router(routes, browser)
  routers.push(router)
  return {
    browser,
    router,
  }
}

afterEach(() => {
  for (const router of routers.splice(0)) router.dispose()
})

test('matches the initial URL including decoded parameters, search and hash', () => {
  const { router } = setup(
    [
      {
        path: '/users/:id',
        name: 'user',
      },
    ],
    '/users/Ada%20Lovelace?tab=profile#bio',
  )
  expect(router.current.value.pathname).toBe('/users/Ada%20Lovelace')
  expect(router.current.value.name).toBe('user')
  expect(router.current.value.params).toEqual({
    id: 'Ada Lovelace',
  })
  expect(router.current.value.search).toBe('?tab=profile')
  expect(router.current.value.hash).toBe('#bio')
  expect(router.current.value.matched).toHaveLength(1)
  expect(router.current.value.meta).toEqual({})
})

test('prioritizes literal routes over parameters independently of declaration order', () => {
  const { router } = setup([
    {
      path: '/users/:id',
      name: 'user',
    },
    {
      path: '/users/new',
      name: 'new-user',
    },
  ])
  router.navigate('/users/new')
  expect(router.current.value.name).toBe('new-user')
  expect(router.current.value.params).toEqual({})
  router.navigate('/users/42')
  expect(router.current.value.name).toBe('user')
  expect(router.current.value.params).toEqual({
    id: '42',
  })
})

test('matches index children and inherits parameters through nested route groups', () => {
  const { router } = setup([
    {
      path: '/teams/:team',
      name: 'team',
      children: [
        {
          path: '',
          name: 'team-index',
        },
        {
          path: 'members',
          children: [
            {
              path: ':member',
              name: 'member',
            },
          ],
        },
      ],
    },
  ])
  router.navigate('/teams/platform/')
  expect(router.current.value.name).toBe('team-index')
  expect(router.current.value.matched.map((route) => route.path)).toEqual([
    '/teams/:team',
    '',
  ])
  router.navigate('/teams/platform/members/ada')
  expect(router.current.value.name).toBe('member')
  expect(router.current.value.matched.map((route) => route.path)).toEqual([
    '/teams/:team',
    'members',
    ':member',
  ])
  expect(router.current.value.params).toEqual({
    team: 'platform',
    member: 'ada',
  })
})

test('returns an unmatched location for unknown paths and malformed encoded segments', () => {
  const { router } = setup([
    {
      path: '/users/:id',
      name: 'user',
    },
  ])
  for (const path of [
    '/missing',
    '/users/%E0%A4%A',
  ]) {
    router.navigate(path)
    expect(router.current.value.pathname).toBe(path)
    expect(router.current.value.name).toBeUndefined()
    expect(router.current.value.params).toEqual({})
    expect(router.current.value.meta).toEqual({})
    expect(router.current.value.matched).toEqual([])
  }
})

test('merges route metadata from parent to child without mutating route definitions', () => {
  const parentMeta = {
    title: 'Projects',
    requiresAuth: true,
    settings: {
      compact: true,
      sidebar: true,
    },
  }
  const childMeta = {
    title: 'Project details',
    settings: {
      compact: false,
    },
  }
  const { router } = setup(
    [
      {
        path: '/projects',
        meta: parentMeta,
        children: [
          {
            path: '',
            name: 'projects',
          },
          {
            path: ':id',
            name: 'project',
            meta: childMeta,
          },
        ],
      },
    ],
    '/projects/42',
  )
  expect(router.current.value.meta).toEqual({
    title: 'Project details',
    requiresAuth: true,
    settings: {
      compact: false,
    },
  })
  expect(router.current.value.matched[0]?.meta).toEqual(parentMeta)
  expect(router.current.value.matched[1]?.meta).toEqual(childMeta)

  router.navigate({
    name: 'projects',
  })
  expect(router.current.value.meta).toEqual(parentMeta)
  expect(parentMeta.title).toBe('Projects')
  expect(parentMeta.settings.sidebar).toBe(true)
})

test('updates metadata reactively during navigation and history traversal', () => {
  const { router } = setup([
    {
      path: '/',
      meta: {
        title: 'Home',
      },
    },
    {
      path: '/products',
      meta: {
        title: 'Products',
      },
    },
    {
      path: '/plain',
    },
  ])
  const seen: unknown[] = []
  const stop = watch(
    () => router.current.value.meta.title,
    (title) => seen.push(title),
    {
      immediate: true,
    },
  )
  try {
    router.navigate('/products')
    router.navigate('/plain')
    expect(router.current.value.meta).toEqual({})
    router.back()
    router.forward()
    router.navigate('/products')
    router.navigate('/missing')
    expect(router.current.value.meta).toEqual({})
    expect(seen).toEqual([
      'Home',
      'Products',
      undefined,
      'Products',
      undefined,
      'Products',
      undefined,
    ])
  } finally {
    stop()
  }
})

test('resolves named destinations with encoded parameters without navigating', () => {
  const { browser, router } = setup([
    {
      path: '/teams/:team',
      children: [
        {
          path: 'members/:id',
          name: 'member',
        },
      ],
    },
  ])
  const destination = {
    name: 'member',
    params: {
      team: 'A/B',
      id: 42,
    },
    search: 'tab=details',
    hash: 'profile',
  }
  expect(router.href(destination)).toBe(
    'https://example.test/teams/A%2FB/members/42?tab=details#profile',
  )
  expect(browser.location.href).toBe('https://example.test/')
  router.navigate(destination)
  expect(router.current.value.name).toBe('member')
  expect(router.current.value.params).toEqual({
    team: 'A/B',
    id: '42',
  })
})

test('resolves relative, query-only and hash-only destinations against the current URL', () => {
  const { router } = setup([], '/projects/atlas?tab=one')
  expect(router.href('beacon')).toBe('https://example.test/projects/beacon')
  expect(router.href('?tab=two')).toBe('https://example.test/projects/atlas?tab=two')
  expect(router.href('#summary')).toBe('https://example.test/projects/atlas?tab=one#summary')
})

test('rejects unknown route names and missing or invalid parameters before navigation', () => {
  const { browser, router } = setup([
    {
      path: '/users/:id',
      name: 'user',
    },
  ])
  expect(() =>
    router.navigate({
      name: 'unknown',
    }),
  ).toThrow('Unknown route')
  expect(() =>
    router.navigate({
      name: 'user',
    }),
  ).toThrow('Missing or invalid parameter')
  for (const id of [
    '',
    '.',
    '..',
  ]) {
    expect(() =>
      router.navigate({
        name: 'user',
        params: {
          id,
        },
      }),
    ).toThrow('Missing or invalid parameter')
  }
  expect(browser.location.href).toBe('https://example.test/')
})

test('rejects cross-origin, credential-bearing and non-HTTP destinations', () => {
  const { browser, router } = setup([])
  for (const destination of [
    'https://other.test/',
    '//other.test/',
    'http://example.test/',
    'https://user:pass@example.test/',
    'javascript:void(0)',
  ]) {
    expect(() => router.navigate(destination)).toThrow('same-origin URL')
    expect(browser.location.href).toBe('https://example.test/')
  }
})

test('validates root and child path declarations', () => {
  expect(() =>
    setup([
      {
        path: 'relative',
      },
    ]),
  ).toThrow('root paths must be absolute')
  expect(() =>
    setup([
      {
        path: '/parent',
        children: [
          {
            path: '/absolute',
          },
        ],
      },
    ]),
  ).toThrow('child paths relative')
})

test('rejects invalid segments, parameter names and duplicate inherited parameters', () => {
  for (const path of [
    '/a//b',
    '/a/../b',
    '/a?query',
    '/:123',
    '/:id/:id',
  ]) {
    expect(() =>
      setup([
        {
          path,
        },
      ]),
    ).toThrow(/Invalid/)
  }
  expect(() =>
    setup([
      {
        path: '/:id',
        children: [
          {
            path: ':id',
          },
        ],
      },
    ]),
  ).toThrow('duplicate route parameter')
})

test('rejects empty and duplicate route names across route groups', () => {
  expect(() =>
    setup([
      {
        path: '/',
        name: '',
      },
    ]),
  ).toThrow('Invalid or duplicate route name')
  expect(() =>
    setup([
      {
        path: '/a',
        name: 'duplicate',
        children: [
          {
            path: 'b',
            name: 'duplicate',
          },
        ],
      },
    ]),
  ).toThrow('Invalid or duplicate route name')
})

test('pushes, replaces and traverses history without adding duplicate entries', () => {
  const { router } = setup([])
  router.navigate('/first')
  router.navigate('/first')
  router.navigate('/second', {
    replace: true,
  })
  expect(router.current.value.pathname).toBe('/second')
  router.back()
  expect(router.current.value.pathname).toBe('/')
  router.forward()
  expect(router.current.value.pathname).toBe('/second')
  router.back()
  router.navigate('/third')
  router.forward()
  expect(router.current.value.pathname).toBe('/third')
})

test('notifies route watchers once per URL change and stops listening after disposal', () => {
  const { browser, router } = setup([])
  const seen: string[] = []
  const stop = watch(
    () => router.current.value.href,
    (href) => seen.push(href),
  )
  try {
    router.navigate('/projects')
    router.navigate('/projects')
    browser.dispatchEvent(new Event('popstate'))
    browser.location.href = 'https://example.test/projects#details'
    browser.dispatchEvent(new Event('hashchange'))
    browser.dispatchEvent(new Event('popstate'))
    router.dispose()
    browser.location.href = 'https://example.test/ignored'
    browser.dispatchEvent(new Event('hashchange'))
    browser.dispatchEvent(new Event('popstate'))
    expect(seen).toEqual([
      'https://example.test/projects',
      'https://example.test/projects#details',
    ])
    expect(router.current.value.hash).toBe('#details')
  } finally {
    stop()
  }
})

const exampleRoutes: readonly Route[] = [
  {
    path: '/',
    name: 'home',
  },
  {
    path: '/products',
    name: 'products',
  },
  {
    path: '/products/:id',
    name: 'product',
  },
]

test('history mode resolves application-relative routes beneath a normalized basePath', () => {
  const { router } = setup(exampleRoutes, '/jetset/example/products/42?tab=info#price', {
    basePath: '/jetset/example',
  })
  expect(router.current.value.pathname).toBe('/products/42')
  expect(router.current.value.href).toBe(
    'https://example.test/jetset/example/products/42?tab=info#price',
  )
  expect(router.current.value.params.id).toBe('42')
  expect(router.current.value.search).toBe('?tab=info')
  expect(router.current.value.hash).toBe('#price')
  expect(router.href('/products')).toBe('https://example.test/jetset/example/products')
  expect(router.href('43')).toBe('https://example.test/jetset/example/products/43')
  expect(router.href('?tab=stock')).toBe(
    'https://example.test/jetset/example/products/42?tab=stock',
  )
  expect(router.href('https://example.test/jetset/example/products')).toBe(
    'https://example.test/jetset/example/products',
  )
  router.navigate({
    name: 'home',
  })
  expect(router.current.value.name).toBe('home')
  expect(router.current.value.href).toBe('https://example.test/jetset/example/')
  router.back()
  expect(router.current.value.params.id).toBe('42')
  router.forward()
  expect(router.current.value.name).toBe('home')
})

test('basePath matching respects segment boundaries and accepts either root trailing slash', () => {
  const { browser, router } = setup(exampleRoutes, '/jetset/example', {
    basePath: '/jetset/example/',
  })
  expect(router.current.value.name).toBe('home')
  browser.location.href = 'https://example.test/jetset/examples/products'
  browser.dispatchEvent(new Event('popstate'))
  expect(router.current.value.matched).toEqual([])
  expect(() => router.navigate('https://example.test/jetset/examples/products')).toThrow(
    'outside basePath',
  )
  router.navigate('/products')
  expect(router.current.value.href).toBe('https://example.test/jetset/example/products')
  expect(router.current.value.name).toBe('products')
})

test('validates basePath instead of treating a URL or traversal as the application root', () => {
  for (const basePath of [
    'relative',
    '//other.test/',
    '/a/../b',
    '/a/%2e%2e/b',
    '/a/%2f/b',
    '/a?query',
    '/a#hash',
    '/a//b',
  ]) {
    expect(() =>
      setup(exampleRoutes, '/', {
        basePath,
      }),
    ).toThrow('basePath')
  }
})

test('hash mode matches bookmarked deep links and separates route query, fragment and document query', () => {
  const { router } = setup(
    exampleRoutes,
    '/jetset/example/?source=docs#/products/A%2FB?tab=info#price',
    {
      basePath: '/jetset/example/',
      mode: 'hash',
    },
  )
  expect(router.current.value.pathname).toBe('/products/A%2FB')
  expect(router.current.value.name).toBe('product')
  expect(router.current.value.params.id).toBe('A/B')
  expect(router.current.value.search).toBe('?tab=info')
  expect(router.current.value.hash).toBe('#price')
  expect(router.current.value.href).toBe(
    'https://example.test/jetset/example/?source=docs#/products/A%2FB?tab=info#price',
  )
  expect(
    router.href({
      name: 'product',
      params: {
        id: 'B/C',
      },
      search: 'tab=stock',
      hash: 'specs',
    }),
  ).toBe('https://example.test/jetset/example/?source=docs#/products/B%2FC?tab=stock#specs')
  expect(router.href('43')).toBe('https://example.test/jetset/example/?source=docs#/products/43')
  expect(router.href('?tab=stock')).toBe(
    'https://example.test/jetset/example/?source=docs#/products/A%2FB?tab=stock',
  )
  expect(router.href('#summary')).toBe(
    'https://example.test/jetset/example/?source=docs#/products/A%2FB?tab=info#summary',
  )
  expect(router.href('https://example.test/jetset/example/#/products')).toBe(
    'https://example.test/jetset/example/#/products',
  )
})

test('hash mode supports a hashless home, navigation, replace, back and forward without reloading the document', () => {
  const { browser, router } = setup(exampleRoutes, '/jetset/example/', {
    basePath: '/jetset/example/',
    mode: 'hash',
  })
  expect(router.current.value.name).toBe('home')
  router.navigate('/products')
  router.navigate('/products')
  router.navigate(
    {
      name: 'product',
      params: {
        id: 42,
      },
    },
    {
      replace: true,
    },
  )
  expect(browser.location.href).toBe('https://example.test/jetset/example/#/products/42')
  router.back()
  expect(router.current.value.name).toBe('home')
  router.forward()
  expect(router.current.value.params.id).toBe('42')
})

test('hash and popstate events update route watchers once and invalid or external fragments remain unmatched', () => {
  const { browser, router } = setup(exampleRoutes, '/jetset/example/', {
    basePath: '/jetset/example/',
    mode: 'hash',
  })
  const seen: (string | undefined)[] = []
  const stop = watch(
    () => router.current.value.name,
    (name) => seen.push(name),
  )
  try {
    browser.location.href = 'https://example.test/jetset/example/#/products'
    browser.dispatchEvent(new Event('hashchange'))
    browser.dispatchEvent(new Event('popstate'))
    expect(seen).toEqual([
      'products',
    ])
    for (const href of [
      'https://example.test/jetset/example/#//other.test/products',
      'https://example.test/jetset/example/#invalid',
      'https://example.test/jetset/example/#/products/%E0%A4%A',
      'https://example.test/outside/#/products',
    ]) {
      browser.location.href = href
      browser.dispatchEvent(new Event('hashchange'))
      expect(router.current.value.matched).toEqual([])
    }
    expect(() => router.navigate('https://other.test/#/products')).toThrow('same-origin URL')
    expect(() => router.navigate('https://example.test/outside/#/products')).toThrow(
      'outside basePath',
    )
    router.dispose()
    browser.location.href = 'https://example.test/jetset/example/#/'
    browser.dispatchEvent(new Event('hashchange'))
    expect(router.current.value.name).toBeUndefined()
  } finally {
    stop()
  }
})
