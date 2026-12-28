import { Application, Box, RouterView, watch } from '../dist/index.js'

import Menu from './menu.js'
import router from './router.js'
import { styles } from './styles.js'

watch(router.current, (current) => {
  document.title = `Jetset - ${current.meta.title}`
  document.description = `${current.meta.description}`
})

new Application([
  new Menu(),
  new Box([
    new Box(() => router.current.value.meta.title ?? 'Page not found')
      .tag('h1')
      .class(styles.text.title),
    new Box(() => router.current.value.meta.description).tag('p').class([
      'mt-2',
      styles.text.paragraph,
    ]),
  ])
    .tag('header')
    .class('mb-8'),
  new RouterView(),
]).mount('#app')
