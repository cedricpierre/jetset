import { Router } from '../dist/index.js'
import ProductDetailPage from './product-detail.js'
import Products from './products.js'
import Profile from './profile.js'

const router = new Router([
  {
    path: '/example',
    name: 'profile',
    component: new Profile(),
    meta: {
      title: 'Profile',
      description: 'Edit your profile and see the reactive store update live.',
    },
  },
  {
    path: '/example/products',
    children: [
      {
        path: '',
        name: 'products',
        component: new Products(),
        meta: {
          title: 'Products',
          description: 'Browse and filter products from the public JSONing API.',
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
])

export default router
