import {
  Application,
  Box,
  Header,
  Heading,
  Main,
  Paragraph,
  RouterLink,
  RouterView,
  Text,
  watch,
} from '../dist/index.js'
import router from './router.js'
import { Sidebar } from './views.js'

watch(
  router.current,
  (current) => {
    document.title = `${current.meta.title ?? 'Page not found'} · Jetset ERP`
  },
  {
    immediate: true,
  },
)

new Application(
  new Box([
    new Sidebar(),
    new Main([
      new Header([
        new Box([
          new Heading(() => router.current.value.meta.title ?? 'Page not found'),
          new Paragraph(
            () => router.current.value.meta.description ?? 'The requested page does not exist.',
          ),
        ]),
        new Text('DEMO').class('demo-badge'),
      ]).class('page-header'),
      new RouterView(),
      new Box([
        new Paragraph('This route is unavailable.'),
        new RouterLink('Return to overview').to('dashboard').class('primary'),
      ]).when(() => router.current.value.matched.length === 0),
    ]).class('workspace-main'),
  ]).class('workspace'),
).mount('#app')
