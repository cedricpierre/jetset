import type { Router } from './index.js'

const routers = new WeakMap<object, Router>()

export function registerRouter(browser: object, router: Router): void {
  routers.set(browser, router)
}

export function unregisterRouter(browser: object, router: Router): void {
  if (routers.get(browser) === router) routers.delete(browser)
}

export function getRouterForBrowser(browser = globalThis.window): Router {
  const router = routers.get(browser)
  if (!router) throw new Error('Create a Router before using router widgets')
  return router
}
