import { Application, Box, RouterView } from '../dist/index.js'

import Menu from './menu.js'
import router from './router.js'

const pages = {
  profile: {
    title: 'Profile',
    description: 'Edit your profile and see the reactive store update live.',
  },
  products: {
    title: 'Products',
    description: 'Browse and filter products from the public JSONing API.',
  },
  'product-detail': {
    title: 'Product details',
    description: 'View a product by its route parameter.',
  },
}

const currentPage = () =>
  pages[router.current.value.name] ?? {
    title: 'Page not found',
  }

new Application([
  new Menu(),
  new Box([
    new Box(() => currentPage().title).tag('h1').class('text-3xl font-bold tracking-tight'),
    new Box(() => currentPage().description)
      .tag('p')
      .class('mt-2 text-slate-700 dark:text-slate-300'),
  ])
    .tag('header')
    .class('mb-8'),
  new RouterView(),
]).mount('#app')
