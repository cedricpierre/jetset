import { Router } from '../dist/index.js'
import ProductDetailPage from './product-detail.js'
import Products from './products.js'
import Profile from './profile.js'

const router = new Router(
  [
    {
      path: '/',
      name: 'profile',
      component: new Profile(),
      meta: {
        title: 'Profile',
        description: 'Edit your profile and see the reactive store update live.',
      },
    },
    {
      path: '/products',
      children: [
        {
          path: '',
          name: 'products',
          component: new Products(),
          meta: {
            title: 'Products',
            description: 'Browse and filter the sample product catalogue.',
          },
          children: [
            {
              path: ':id',
              name: 'product-detail',
              component: new ProductDetailPage(),
              meta: {
                title: 'Product details',
                description: 'View a product by its route parameter.',
              },
            },
          ],
        },
      ],
    },
  ],
  {
    basePath: new URL('.', import.meta.url).pathname,
    mode: 'hash',
  },
)

export default router
