import { expect, test } from 'bun:test'
import {
  addCustomer,
  addProduct,
  adjustStock,
  allowedTransitions,
  createOrder,
  initialState,
  orderTotal,
  parsePrice,
  statistics,
  transitionOrder,
} from '../model.js'

test('dashboard statistics reflect stock and orders rather than hardcoded values', () => {
  const state = initialState()
  const before = statistics(state)
  adjustStock(state, 'P8', 20)
  expect(statistics(state).lowStock).toBe(before.lowStock - 1)
  expect(statistics(state).inventoryValue).toBe(before.inventoryValue + 20 * 5300)
})

test('multi-line order reserves stock once and captures historical prices', () => {
  const state = initialState()
  const stock = state.products[0].stock
  const order = createOrder(
    state,
    'C1',
    [
      {
        productId: 'P1',
        quantity: 2,
      },
      {
        productId: 'P3',
        quantity: 1,
      },
      {
        productId: 'P1',
        quantity: 1,
      },
    ],
    '2026-12-29',
  )
  expect(order.lines).toHaveLength(2)
  expect(state.products[0].stock).toBe(stock - 3)
  expect(orderTotal(order)).toBe(3 * 42900 + 14900)
  state.products[0].price = 1
  expect(orderTotal(order)).toBe(3 * 42900 + 14900)
})

test('insufficient stock rejects the entire order without side effects', () => {
  const state = initialState()
  const before = JSON.stringify(state)
  expect(() =>
    createOrder(state, 'C1', [
      {
        productId: 'P1',
        quantity: 1,
      },
      {
        productId: 'P8',
        quantity: 1,
      },
    ]),
  ).toThrow('only 0 units')
  expect(JSON.stringify(state)).toBe(before)
})

test('cancellation restores reserved stock once and shipped orders cannot be cancelled', () => {
  const state = initialState()
  const stock = state.products[0].stock
  const order = createOrder(state, 'C1', [
    {
      productId: 'P1',
      quantity: 2,
    },
  ])
  transitionOrder(state, order.id, 'Confirmed')
  transitionOrder(state, order.id, 'Cancelled')
  expect(state.products[0].stock).toBe(stock)
  expect(() => transitionOrder(state, order.id, 'Cancelled')).toThrow('not allowed')
  expect(state.products[0].stock).toBe(stock)
  const shipped = createOrder(state, 'C1', [
    {
      productId: 'P1',
      quantity: 1,
    },
  ])
  transitionOrder(state, shipped.id, 'Confirmed')
  transitionOrder(state, shipped.id, 'Shipped')
  expect(allowedTransitions(shipped.status)).toEqual([])
  expect(() => transitionOrder(state, shipped.id, 'Cancelled')).toThrow('not allowed')
})

test('rejects invalid quantities, unknown records and negative adjustments', () => {
  const state = initialState()
  const before = JSON.stringify(state)
  expect(() => createOrder(state, 'missing', [])).toThrow('Customer not found')
  expect(() => createOrder(state, 'C1', [])).toThrow('Add at least one')
  expect(() =>
    createOrder(state, 'C1', [
      {
        productId: 'P1',
        quantity: -1,
      },
    ]),
  ).toThrow('Quantity')
  expect(() =>
    createOrder(state, 'C1', [
      {
        productId: 'P1',
        quantity: 1.5,
      },
    ]),
  ).toThrow('Quantity')
  expect(() => adjustStock(state, 'P1', -1000)).toThrow('Available stock')
  expect(JSON.stringify(state)).toBe(before)
})

test('products and customers have unique identifiers and euro amounts are validated', () => {
  const state = initialState()
  expect(parsePrice('12.50')).toBe(1250)
  expect(() => parsePrice('1.234')).toThrow('valid euro amount')
  const product = addProduct(state, {
    sku: 'NEW-1',
    name: 'Storage bin',
    category: 'Storage',
    price: '12.50',
    cost: '5.10',
    stock: '5',
    reorder: '2',
  })
  expect(product.id).toBe('P9')
  expect(product.cost).toBe(510)
  expect(() =>
    addProduct(state, {
      ...product,
      sku: 'new-1',
    }),
  ).toThrow('SKU already exists')
  const customer = addCustomer(state, {
    name: 'New Co',
    contact: 'Example Person',
    email: 'new@example.test',
    city: 'Brussels',
  })
  expect(customer.id).toBe('C6')
  expect(() => addCustomer(state, customer)).toThrow('email already exists')
})
