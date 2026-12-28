import { reactive } from '../../core/src/reactivity.js'
import { type Content, type Value, Widget } from '../../dom/src/index.js'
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
      href: string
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
    if (!router) return

    this.attr('href', () => {
      const action = this.action.value
      if (action?.kind === 'route') return action.href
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
        router[action.direction]()
      } else if (action.kind === 'route' && anchor.href === action.href) {
        const target =
          anchor.target ||
          anchor.ownerDocument.querySelector('base[target]')?.getAttribute('target')
        if ((target && target.toLowerCase() !== '_self') || anchor.hasAttribute('download')) return
        event.preventDefault()
        router.navigate(action.href, {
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
    if (!this.router) return this.attr('href', value)
    this.action.value = {
      kind: 'href',
      value,
    }
    return this
  }

  /** Link to a named route while preserving native anchor behavior for modified clicks. */
  to(name: string, { replace = false, ...destination }: RouteOptions = {}): this {
    const href = this.requireRouter().href({
      ...destination,
      name,
    })
    this.action.value = {
      kind: 'route',
      href,
      replace,
    }
    return this
  }

  back(): this {
    this.requireRouter()
    this.action.value = {
      kind: 'history',
      direction: 'back',
    }
    return this
  }

  forward(): this {
    this.requireRouter()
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
    if (!this.router) throw new Error('Pass a Router to Link to use to(), back(), or forward()')
    return this.router
  }
}
