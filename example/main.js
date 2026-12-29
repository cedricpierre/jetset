import { Application, Header, Heading, Paragraph, RouterView, watch } from '../dist/index.js'

import Menu from './menu.js'
import router from './router.js'
import { styles } from './styles.js'

watch(
  router.current,
  (current) => {
    document.title = `Jetset - ${current.meta.title ?? 'Page not found'}`
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', String(current.meta.description ?? 'Jetset demonstration'))
  },
  {
    immediate: true,
  },
)

new Application([
  new Menu(),
  new Header([
    new Heading(() => router.current.value.meta.title ?? 'Page not found').class(styles.text.title),
    new Paragraph(() => router.current.value.meta.description).class([
      'mt-2',
      styles.text.paragraph,
    ]),
  ]).class('mb-8'),
  new RouterView(),
]).mount('#app')
