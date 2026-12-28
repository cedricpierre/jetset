import { reactive } from '../../core/src/index.js'
import { type Content, type Value, Widget } from '../../dom/src/index.js'
import { getRouterForBrowser } from '../../router/src/browser-router.js'
import type { NamedDestination, Router } from '../../router/src/index.js'

type RouteOptions = Omit<NamedDestination, 'name'> & {
  replace?: boolean
}
type LinkAction =
  | {
      kind: 'href'
      value: Value<string>
    }
  | {
      kind: 'route'
      destination: NamedDestination | string
      replace: boolean
    }
  | {
      kind: 'history'
      direction: 'back' | 'forward'
    }

function hasModifier(event: MouseEvent | KeyboardEvent): boolean {
  return event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
}

export class Link extends Widget<HTMLAnchorElement> {
  private readonly action = reactive<LinkAction | undefined>(undefined)

  constructor(
    content: Content = '',
    private readonly router?: Router,
  ) {
    super(content, 'a')
    this.attr('href', () => {
      const action = this.action.value
      if (action?.kind === 'route') return this.routeHref(action.destination)
      if (action?.kind !== 'href') return undefined
      const value = action.value
      if (typeof value === 'string') return value
      return typeof value === 'function' ? value() : value.value
    })
    this.attr('role', () => (this.action.value?.kind === 'history' ? 'button' : undefined))
    this.attr('tabindex', () => (this.action.value?.kind === 'history' ? 0 : undefined))
    this.on('click', (event) => {
      const action = this.action.value
      const anchor = this.element
      if (!action || !anchor || event.defaultPrevented || event.button !== 0 || hasModifier(event))
        return
      if (action.kind === 'history') {
        event.preventDefault()
        this.requireRouter()[action.direction]()
      } else if (action.kind === 'route' && anchor.href === this.routeHref(action.destination)) {
        const target =
          anchor.target ||
          anchor.ownerDocument.querySelector('base[target]')?.getAttribute('target')
        if ((target && target.toLowerCase() !== '_self') || anchor.hasAttribute('download')) return
        event.preventDefault()
        this.requireRouter().navigate(action.destination, {
          replace: action.replace,
        })
      }
    })
    this.on('keydown', (event) => {
      if (this.action.value?.kind !== 'history' || event.defaultPrevented || hasModifier(event))
        return
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      if (!event.repeat) this.element?.click()
    })
  }

  href(value: Value<string>): this {
    this.action.value = {
      kind: 'href',
      value,
    }
    return this
  }

  /** Link to a named route while preserving native anchor behavior for modified clicks. */
  to(name: string, { replace = false, ...destination }: RouteOptions = {}): this {
    const target = {
      ...destination,
      name,
    }
    this.action.value = {
      kind: 'route',
      destination: this.router ? this.router.href(target) : target,
      replace,
    }
    return this
  }

  back(): this {
    this.action.value = {
      kind: 'history',
      direction: 'back',
    }
    return this
  }

  forward(): this {
    this.action.value = {
      kind: 'history',
      direction: 'forward',
    }
    return this
  }

  target(value: Value<string>): this {
    return this.attr('target', value)
  }
  rel(value: Value<string>): this {
    return this.attr('rel', value)
  }

  private requireRouter(): Router {
    return this.router ?? getRouterForBrowser(this.element?.ownerDocument.defaultView ?? undefined)
  }

  private routeHref(destination: NamedDestination | string): string {
    return typeof destination === 'string' ? destination : this.requireRouter().href(destination)
  }
}
