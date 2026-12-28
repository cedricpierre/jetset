import { Router } from '../dist/index.js'
import ProductDetailPage from './product-detail.js'
import Products from './products.js'
import Profile from './profile.js'

const router = new Router([
  {
    path: '/example',
    name: 'profile',
    component: new Profile(),
  },
  {
    path: '/example/products',
    children: [
      {
        path: '',
        name: 'products',
        component: new Products(),
      },
      {
        path: ':id',
        name: 'product-detail',
        component: new ProductDetailPage(),
      },
    ],
  },
])

export default router
