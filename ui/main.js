import { Application, Router } from '../dist/index.js'
import { DocsApp } from './docs/docs-app.js'
import { AlertDocsPage } from './docs/pages/alert.js'
import { BadgeDocsPage } from './docs/pages/badge.js'
import { ButtonDocsPage } from './docs/pages/button.js'
import { CardDocsPage } from './docs/pages/card.js'
import { ComponentsIndexPage } from './docs/pages/components-index.js'
import { InputDocsPage } from './docs/pages/input.js'
import { SwitchDocsPage } from './docs/pages/switch.js'
import { TypographyDocsPage } from './docs/pages/typography.js'

const router = new Router(
  [
    {
      path: '/docs/components',
      name: 'components',
      component: ComponentsIndexPage,
    },
    {
      path: '/docs/components/button',
      name: 'button',
      component: ButtonDocsPage,
    },
    {
      path: '/docs/components/badge',
      name: 'badge',
      component: BadgeDocsPage,
    },
    {
      path: '/docs/components/card',
      name: 'card',
      component: CardDocsPage,
    },
    {
      path: '/docs/components/switch',
      name: 'switch',
      component: SwitchDocsPage,
    },
    {
      path: '/docs/components/input',
      name: 'input',
      component: InputDocsPage,
    },
    {
      path: '/docs/components/alert',
      name: 'alert',
      component: AlertDocsPage,
    },
    {
      path: '/docs/typography',
      name: 'typography',
      component: TypographyDocsPage,
    },
  ],
  {
    mode: 'hash',
    basePath: '/ui',
  },
)

if (!router.current.value.matched.length) {
  router.navigate(
    {
      name: 'components',
    },
    {
      replace: true,
    },
  )
}

new Application(new DocsApp(router)).mount('#app')
