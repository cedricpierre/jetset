import { Application, Box, RouterView } from '../dist/index.js'

import Menu from './menu.js'
import store from './store.js'
import router from './router.js'


new Application([
  new Menu(),
  new Box([
    new Box(() => currentPage()?.title).tag('h1').class('text-3xl font-bold tracking-tight'),
    new Box(() => currentPage()?.description)
      .tag('p')
      .class('mt-2 text-slate-700 dark:text-slate-300'),
  ])
    .tag('header')
    .class('mb-8'),
  new RouterView(),
])

  .use(store)
  .user(router)
  .mount('#app')
