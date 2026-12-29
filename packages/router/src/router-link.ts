import { reactive } from '../../core/src/index.js'
import { type Content, type Value, Widget } from '../../dom/src/index.js'
import { getRouterForBrowser } from './browser-router.js'
import type { NamedDestination, Router } from './index.js'

type RouteOptions = Omit<NamedDestination, 'name'> & {
  replace?: boolean
}

type RouteAction = {
  destination: NamedDestination
  replace: boolean
}

/** Native anchor for named client-side routes, preserving ordinary browser link behavior. */
export class RouterLink extends Widget<HTMLAnchorElement> {
  private readonly action = reactive<RouteAction | undefined>(undefined)

  constructor(
    content: Content = '',
    private readonly router?: Router,
  ) {
    super(content, 'a')
    this.attr('href', () => {
      const action = this.action.value
      return action ? this.requireRouter().href(action.destination) : undefined
    })
    this.on('click', (event) => {
      const action = this.action.value
      const anchor = this.element
      if (
        !action ||
        !anchor ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return

      const router = this.requireRouter()
      if (anchor.href !== router.href(action.destination)) return
      const target =
        anchor.target || anchor.ownerDocument.querySelector('base[target]')?.getAttribute('target')
      if ((target && target.toLowerCase() !== '_self') || anchor.hasAttribute('download')) return
      event.preventDefault()
      router.navigate(action.destination, {
        replace: action.replace,
      })
    })
  }

  to(name: string, { replace = false, ...destination }: RouteOptions = {}): this {
    this.action.value = {
      destination: {
        ...destination,
        name,
      },
      replace,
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
}
