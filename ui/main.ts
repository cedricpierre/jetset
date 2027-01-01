import { Application, Router } from '../dist/index.js'
import { componentPages, componentPath, componentSlug } from './docs/component-pages.js'
import { DocsApp } from './docs/docs-app.js'
import { ComponentsIndexPage } from './docs/pages/components-index.js'
import { HomePage } from './docs/pages/home.js'
import { TypographyDocsPage } from './docs/pages/typography.js'

const router = new Router(
  [
    {
      path: '/',
      name: 'home',
      component: HomePage,
    },
    {
      path: '/docs/components',
      name: 'components',
      component: ComponentsIndexPage,
    },
    ...Object.entries(componentPages).map(([name, component]) => ({
      path: componentPath(name),
      name: componentSlug(name),
      component,
    })),
    {
      path: '/docs/typography',
      name: 'typography',
      component: TypographyDocsPage,
    },
  ],
  {
    mode: 'hash',
    basePath: new URL('.', document.baseURI).pathname,
  },
)

if (!router.current.value.matched.length) {
  router.navigate(
    {
      name: 'home',
    },
    {
      replace: true,
    },
  )
}

new Application(new DocsApp(router)).mount('#app')
