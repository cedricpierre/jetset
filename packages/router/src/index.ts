import { type Reactive, reactive } from '../../core/src/index.js'
import type { Widget } from '../../dom/src/index.js'
import { registerRouter, unregisterRouter } from './browser-router.js'

export { RouterLink } from './router-link.js'
export { RouterView } from './router-view.js'

/** Arbitrary application-defined metadata associated with a route. */
export interface RouteMeta {
  readonly [key: string]: unknown
}

export interface Route {
  /** Absolute at the top level, relative under a parent. An empty child path is an index route. */
  readonly path: string
  readonly name?: string
  readonly component?: Widget | (new () => Widget)
  readonly meta?: RouteMeta
  readonly children?: readonly Route[]
}

export interface RouteLocation {
  readonly href: string
  readonly pathname: string
  readonly search: string
  readonly hash: string
  readonly name: string | undefined
  readonly params: Readonly<Record<string, string>>
  /** Shallow merged metadata from the outermost parent to the matched route. */
  readonly meta: RouteMeta
  /** From the outermost parent to the matched route. Empty if no route matches. */
  readonly matched: readonly Route[]
}

export interface NamedDestination {
  name: string
  params?: Readonly<Record<string, string | number>>
  search?: string
  hash?: string
}

export type Destination = string | NamedDestination
type Browser = Pick<Window, 'location' | 'history' | 'addEventListener' | 'removeEventListener'>
type Segment =
  | {
      literal: string
    }
  | {
      parameter: string
    }
type CompiledRoute = {
  segments: Segment[]
  matched: Route[]
  name: string | undefined
}

function pathSegments(path: string): string[] {
  if (path === '' || path === '/') return []
  return path.replace(/^\//, '').replace(/\/$/, '').split('/')
}

function compileRoutes(routes: readonly Route[]): CompiledRoute[] {
  const compiled: CompiledRoute[] = []
  const names = new Set<string>()

  function visit(route: Route, parent?: CompiledRoute): void {
    if (route.path.startsWith('/') === Boolean(parent)) {
      throw new Error(
        `Invalid route path "${route.path}": root paths must be absolute and child paths relative`,
      )
    }
    const segments = [
      ...(parent?.segments ?? []),
    ]
    const parameters = new Set(
      segments.flatMap((segment) =>
        'parameter' in segment
          ? [
              segment.parameter,
            ]
          : [],
      ),
    )
    for (const part of pathSegments(route.path)) {
      if (part.startsWith(':')) {
        const parameter = part.slice(1)
        if (!/^[a-zA-Z_]\w*$/.test(parameter) || parameters.has(parameter)) {
          throw new Error(`Invalid or duplicate route parameter "${part}" in "${route.path}"`)
        }
        parameters.add(parameter)
        segments.push({
          parameter,
        })
      } else {
        if (!part || part === '.' || part === '..' || /[?#\\]/.test(part)) {
          throw new Error(`Invalid route segment "${part}" in "${route.path}"`)
        }
        segments.push({
          literal: part,
        })
      }
    }
    if (route.name !== undefined) {
      if (names.has(route.name) || !route.name)
        throw new Error(`Invalid or duplicate route name "${route.name}"`)
      names.add(route.name)
    }
    const entry = {
      segments,
      matched: [
        ...(parent?.matched ?? []),
        route,
      ],
      name: route.name,
    }
    compiled.push(entry)
    for (const child of route.children ?? []) visit(child, entry)
  }

  for (const route of routes) visit(route)
  return compiled.sort((a, b) => {
    if (a.segments.length !== b.segments.length) return a.segments.length - b.segments.length
    for (const [index, segment] of a.segments.entries()) {
      const other = b.segments[index]
      if (!other) break
      const priority = Number('literal' in other) - Number('literal' in segment)
      if (priority) return priority
    }
    return b.matched.length - a.matched.length
  })
}

function matchLocation(routes: readonly CompiledRoute[], url: URL): RouteLocation {
  const location = {
    href: url.href,
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
  }
  let parts: string[]
  try {
    parts = pathSegments(url.pathname).map((part) => decodeURIComponent(part))
  } catch {
    return {
      ...location,
      name: undefined,
      params: {},
      meta: {},
      matched: [],
    }
  }

  for (const route of routes) {
    if (route.segments.length !== parts.length) continue
    const params: [
      string,
      string,
    ][] = []
    const matches = route.segments.every((segment, index) => {
      const part = parts[index]
      if (!part) return false
      if ('literal' in segment) return segment.literal === part
      params.push([
        segment.parameter,
        part,
      ])
      return true
    })
    if (matches)
      return {
        ...location,
        name: route.name,
        params: Object.fromEntries(params),
        meta: Object.fromEntries(
          route.matched.flatMap((match) => Object.entries(match.meta ?? {})),
        ),
        matched: route.matched,
      }
  }
  return {
    ...location,
    name: undefined,
    params: {},
    meta: {},
    matched: [],
  }
}

export class Router {
  private readonly routes: CompiledRoute[]
  private readonly browser: Browser
  private readonly location: Reactive<RouteLocation>
  private lastHref: string

  constructor(routes: readonly Route[], browser: Browser = window) {
    this.routes = compileRoutes(routes)
    this.browser = browser
    const url = new URL(browser.location.href)
    this.lastHref = url.href
    this.location = reactive(matchLocation(this.routes, url))
    browser.addEventListener('popstate', this.sync)
    browser.addEventListener('hashchange', this.sync)
    registerRouter(browser, this)
  }

  get current(): Readonly<Reactive<RouteLocation>> {
    return this.location
  }

  /** Resolve a path, relative URL or named destination to a same-origin URL. */
  href(to: Destination): string {
    const base = new URL(this.browser.location.href)
    const url = typeof to === 'string' ? new URL(to, base) : this.namedUrl(to, base)
    if (
      url.origin !== base.origin ||
      url.protocol !== base.protocol ||
      url.username ||
      url.password
    ) {
      throw new Error('Router navigation requires a same-origin URL without credentials')
    }
    return url.href
  }

  navigate(
    to: Destination,
    options: {
      replace?: boolean
    } = {},
  ): void {
    const href = this.href(to)
    if (options.replace) this.browser.history.replaceState(null, '', href)
    else if (href !== this.browser.location.href) this.browser.history.pushState(null, '', href)
    this.sync()
  }

  back(): void {
    this.browser.history.back()
  }

  forward(): void {
    this.browser.history.forward()
  }

  /** Stop observing browser history and hash changes. */
  dispose(): void {
    this.browser.removeEventListener('popstate', this.sync)
    this.browser.removeEventListener('hashchange', this.sync)
    unregisterRouter(this.browser, this)
  }

  private readonly sync = (): void => {
    const href = this.browser.location.href
    if (href === this.lastHref) return
    const location = matchLocation(this.routes, new URL(href))
    this.lastHref = href
    this.location.value = location
  }

  private namedUrl(to: NamedDestination, base: URL): URL {
    const route = this.routes.find((candidate) => candidate.name === to.name)
    if (!route) throw new Error(`Unknown route "${to.name}"`)
    const segments = route.segments.map((segment) => {
      if ('literal' in segment) return encodeURIComponent(segment.literal)
      const params = to.params
      const value =
        params && Object.hasOwn(params, segment.parameter) ? params[segment.parameter] : undefined
      if (value === undefined || value === '' || value === '.' || value === '..') {
        throw new Error(
          `Missing or invalid parameter "${segment.parameter}" for route "${to.name}"`,
        )
      }
      return encodeURIComponent(String(value))
    })
    const url = new URL(`/${segments.join('/')}`, base)
    url.search = to.search ?? ''
    url.hash = to.hash ?? ''
    return url
  }
}
