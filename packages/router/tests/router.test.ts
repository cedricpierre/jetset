import { afterEach, expect, test } from 'bun:test'
import { watch } from '../../core/src/index.js'
import { type Route, Router } from '../src/index.js'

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

function setup(routes: readonly Route[], path = '/') {
  const browser = createBrowser(path)
  const router = new Router(routes, browser)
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
