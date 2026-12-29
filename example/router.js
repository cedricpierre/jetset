import { Router } from '../dist/index.js'
import {
  CustomerDetail,
  Customers,
  Dashboard,
  Inventory,
  NewCustomer,
  NewOrder,
  NewProduct,
  OrderDetail,
  Orders,
  ProductDetail,
  Settings,
} from './views.js'

const router = new Router(
  [
    {
      path: '/',
      name: 'dashboard',
      component: Dashboard,
      meta: {
        title: 'Overview',
        description: 'Monitor sales, inventory and operational activity.',
      },
    },
    {
      path: '/products',
      name: 'products',
      component: Inventory,
      meta: {
        title: 'Inventory',
        description: 'Manage your product catalogue and available stock.',
      },
    },
    {
      path: '/products/new',
      name: 'product-new',
      component: NewProduct,
      meta: {
        title: 'New product',
        description: 'Add a product to your inventory.',
      },
    },
    {
      path: '/products/:id',
      name: 'product-detail',
      component: ProductDetail,
      meta: {
        title: 'Product details',
        description: 'Inspect the product and adjust stock.',
      },
    },
    {
      path: '/orders',
      name: 'orders',
      component: Orders,
      meta: {
        title: 'Sales orders',
        description: 'Track and fulfil customer orders.',
      },
    },
    {
      path: '/orders/new',
      name: 'order-new',
      component: NewOrder,
      meta: {
        title: 'New sales order',
        description: 'Create a multi-line order and reserve stock.',
      },
    },
    {
      path: '/orders/:id',
      name: 'order-detail',
      component: OrderDetail,
      meta: {
        title: 'Order details',
        description: 'Review items and manage the order lifecycle.',
      },
    },
    {
      path: '/customers',
      name: 'customers',
      component: Customers,
      meta: {
        title: 'Customers',
        description: 'Manage companies and customer relationships.',
      },
    },
    {
      path: '/customers/new',
      name: 'customer-new',
      component: NewCustomer,
      meta: {
        title: 'New customer',
        description: 'Register a sample customer.',
      },
    },
    {
      path: '/customers/:id',
      name: 'customer-detail',
      component: CustomerDetail,
      meta: {
        title: 'Customer details',
        description: 'Review the contact and order history.',
      },
    },
    {
      path: '/settings',
      name: 'settings',
      component: Settings,
      meta: {
        title: 'Settings',
        description: 'Manage local demo data.',
      },
    },
  ],
  {
    basePath: new URL('.', import.meta.url).pathname,
    mode: 'hash',
  },
)

export default router
