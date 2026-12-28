import { Widget } from '../../dom/src/index.js'
import { getRouterForBrowser } from './browser-router.js'
import type { Route, Router } from './index.js'

const outlets = new WeakMap<
  Node,
  {
    router: Router
    depth: number
  }
>()

/** Displays the matched route component for this outlet's nesting level. */
export class RouterView extends Widget {
  override render() {
    let router: Router | undefined
    let depth = 0
    let previous: Route | undefined
    let view: Widget | undefined

    return () => {
      if (!router) {
        const element = this.element
        if (!element) return undefined
        router = getRouterForBrowser(element.ownerDocument.defaultView ?? undefined)

        for (let ancestor = element.parentNode; ancestor; ancestor = ancestor.parentNode) {
          const outlet = outlets.get(ancestor)
          if (outlet?.router === router) {
            depth = outlet.depth + 1
            break
          }
        }
        outlets.set(element, {
          router,
          depth,
        })
      }

      const route = router.current.value.matched.filter((match) => match.component)[depth]
      if (route !== previous) {
        previous = route
        const component = route?.component
        view = typeof component === 'function' ? new component() : component
      }
      return view
    }
  }

  override onUnmount(): void {
    if (this.element) outlets.delete(this.element)
  }
}
