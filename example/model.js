/** Pure business logic for the mock ERP. Prices are stored as integer cents. */
export const statuses = [
  'Draft',
  'Confirmed',
  'Shipped',
  'Cancelled',
]

export const money = (cents) =>
  new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100)

export function initialState() {
  return {
    nextProduct: 9,
    nextCustomer: 6,
    nextOrder: 1009,
    products: [
      {
        id: 'P1',
        sku: 'WS-001',
        name: 'Adjustable desk',
        category: 'Workspace',
        price: 42900,
        cost: 25500,
        stock: 34,
        reorder: 10,
      },
      {
        id: 'P2',
        sku: 'WS-002',
        name: 'Ergonomic chair',
        category: 'Workspace',
        price: 28900,
        cost: 17200,
        stock: 8,
        reorder: 12,
      },
      {
        id: 'P3',
        sku: 'EL-003',
        name: 'USB-C docking station',
        category: 'Electronics',
        price: 14900,
        cost: 8200,
        stock: 42,
        reorder: 15,
      },
      {
        id: 'P4',
        sku: 'EL-004',
        name: '24-inch monitor',
        category: 'Electronics',
        price: 23900,
        cost: 15100,
        stock: 6,
        reorder: 10,
      },
      {
        id: 'P5',
        sku: 'OF-005',
        name: 'Desk lamp',
        category: 'Office supplies',
        price: 5900,
        cost: 2800,
        stock: 65,
        reorder: 20,
      },
      {
        id: 'P6',
        sku: 'OF-006',
        name: 'Notebook set',
        category: 'Office supplies',
        price: 2400,
        cost: 900,
        stock: 120,
        reorder: 30,
      },
      {
        id: 'P7',
        sku: 'EL-007',
        name: 'Wireless keyboard',
        category: 'Electronics',
        price: 7900,
        cost: 4100,
        stock: 21,
        reorder: 10,
      },
      {
        id: 'P8',
        sku: 'WS-008',
        name: 'Monitor arm',
        category: 'Workspace',
        price: 9900,
        cost: 5300,
        stock: 0,
        reorder: 10,
      },
    ],
    customers: [
      {
        id: 'C1',
        name: 'Northstar Studio',
        contact: 'Amelia Reed',
        email: 'amelia@example.test',
        city: 'Brussels',
      },
      {
        id: 'C2',
        name: 'Meridian Works',
        contact: 'Liam Vermeulen',
        email: 'liam@example.test',
        city: 'Antwerp',
      },
      {
        id: 'C3',
        name: 'Forma Collective',
        contact: 'Sofia Martin',
        email: 'sofia@example.test',
        city: 'Liège',
      },
      {
        id: 'C4',
        name: 'Atlas Engineering',
        contact: 'Noah Jensen',
        email: 'noah@example.test',
        city: 'Maastricht',
      },
      {
        id: 'C5',
        name: 'Field & Co.',
        contact: 'Mila Laurent',
        email: 'mila@example.test',
        city: 'Ghent',
      },
    ],
    // Stock represents currently available units, after seed orders have been reserved.
    orders: [
      {
        id: 'SO-1008',
        customerId: 'C1',
        date: '2026-12-29',
        status: 'Confirmed',
        lines: [
          {
            productId: 'P1',
            quantity: 3,
            unitPrice: 42900,
          },
          {
            productId: 'P3',
            quantity: 3,
            unitPrice: 14900,
          },
        ],
      },
      {
        id: 'SO-1007',
        customerId: 'C2',
        date: '2026-12-28',
        status: 'Draft',
        lines: [
          {
            productId: 'P2',
            quantity: 4,
            unitPrice: 28900,
          },
        ],
      },
      {
        id: 'SO-1006',
        customerId: 'C3',
        date: '2026-12-27',
        status: 'Shipped',
        lines: [
          {
            productId: 'P4',
            quantity: 6,
            unitPrice: 23900,
          },
        ],
      },
      {
        id: 'SO-1005',
        customerId: 'C4',
        date: '2026-12-25',
        status: 'Shipped',
        lines: [
          {
            productId: 'P5',
            quantity: 12,
            unitPrice: 5900,
          },
          {
            productId: 'P6',
            quantity: 20,
            unitPrice: 2400,
          },
        ],
      },
      {
        id: 'SO-1004',
        customerId: 'C5',
        date: '2026-12-23',
        status: 'Cancelled',
        lines: [
          {
            productId: 'P8',
            quantity: 2,
            unitPrice: 9900,
          },
        ],
      },
      {
        id: 'SO-1003',
        customerId: 'C2',
        date: '2026-12-21',
        status: 'Shipped',
        lines: [
          {
            productId: 'P7',
            quantity: 10,
            unitPrice: 7900,
          },
        ],
      },
      {
        id: 'SO-1002',
        customerId: 'C1',
        date: '2026-12-20',
        status: 'Confirmed',
        lines: [
          {
            productId: 'P3',
            quantity: 5,
            unitPrice: 14900,
          },
        ],
      },
      {
        id: 'SO-1001',
        customerId: 'C4',
        date: '2026-12-18',
        status: 'Shipped',
        lines: [
          {
            productId: 'P1',
            quantity: 2,
            unitPrice: 42900,
          },
        ],
      },
    ],
  }
}

function lookup(items, id, label) {
  const item = items.find((row) => row.id === id)
  if (!item) throw new Error(`${label} not found.`)
  return item
}

function integer(value, label, min = 0) {
  if (!Number.isSafeInteger(value) || value < min || value > 100_000_000) {
    throw new Error(`${label} must be a whole number between ${min} and 100000000.`)
  }
  return value
}

function required(value, label) {
  const clean = String(value ?? '').trim()
  if (!clean) throw new Error(`${label} is required.`)
  return clean
}

export function parsePrice(value) {
  const raw = String(value).trim()
  if (!/^\d+(?:\.\d{1,2})?$/.test(raw))
    throw new Error('Enter a valid euro amount with at most two decimal places.')
  return integer(Math.round(Number(raw) * 100), 'Amount')
}

export function orderTotal(order) {
  return order.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0)
}

export function statistics(state) {
  const active = state.orders.filter((order) => order.status !== 'Cancelled')
  return {
    sales: active.reduce((sum, order) => sum + orderTotal(order), 0),
    openOrders: active.filter((order) => order.status !== 'Shipped').length,
    inventoryValue: state.products.reduce((sum, product) => sum + product.cost * product.stock, 0),
    lowStock: state.products.filter((product) => product.stock <= product.reorder).length,
  }
}

export function addProduct(state, form) {
  const sku = required(form.sku, 'SKU').toUpperCase()
  if (state.products.some((product) => product.sku === sku))
    throw new Error('This SKU already exists.')
  const name = required(form.name, 'Product name')
  const category = required(form.category, 'Category')
  const price = parsePrice(form.price)
  const cost = parsePrice(form.cost)
  const stock = integer(Number(form.stock), 'Stock')
  const reorder = integer(Number(form.reorder), 'Reorder threshold')
  const product = {
    id: `P${state.nextProduct}`,
    sku,
    name,
    category,
    price,
    cost,
    stock,
    reorder,
  }
  state.nextProduct++
  state.products.push(product)
  return product
}

export function addCustomer(state, form) {
  const email = required(form.email, 'Email')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Invalid email address.')
  if (state.customers.some((customer) => customer.email.toLowerCase() === email.toLowerCase()))
    throw new Error('This email already exists.')
  const customer = {
    id: `C${state.nextCustomer}`,
    name: required(form.name, 'Company'),
    contact: required(form.contact, 'Contact'),
    email,
    city: required(form.city, 'City'),
  }
  state.nextCustomer++
  state.customers.push(customer)
  return customer
}

export function adjustStock(state, productId, change) {
  const product = lookup(state.products, productId, 'Product')
  if (!Number.isSafeInteger(change) || !change) throw new Error('Enter a non-zero whole number.')
  product.stock = integer(product.stock + change, 'Available stock')
  return product.stock
}

/** Validate every line before mutating stock or creating the order. */
export function createOrder(
  state,
  customerId,
  items,
  date = new Date().toISOString().slice(0, 10),
) {
  lookup(state.customers, customerId, 'Customer')
  if (!items.length) throw new Error('Add at least one product.')
  const requested = new Map()
  for (const item of items) {
    const quantity = integer(Number(item.quantity), 'Quantity', 1)
    requested.set(
      item.productId,
      integer((requested.get(item.productId) ?? 0) + quantity, 'Quantity', 1),
    )
  }
  const lines = [
    ...requested,
  ].map(([productId, quantity]) => {
    const product = lookup(state.products, productId, 'Product')
    if (product.stock < quantity)
      throw new Error(`${product.name}: only ${product.stock} units available.`)
    return {
      productId,
      quantity,
      unitPrice: product.price,
    }
  })
  const order = {
    id: `SO-${state.nextOrder}`,
    customerId,
    date,
    status: 'Draft',
    lines,
  }
  for (const line of lines) lookup(state.products, line.productId, 'Product').stock -= line.quantity
  state.nextOrder++
  state.orders.unshift(order)
  return order
}

export function allowedTransitions(status) {
  if (status === 'Draft')
    return [
      'Confirmed',
      'Cancelled',
    ]
  if (status === 'Confirmed')
    return [
      'Shipped',
      'Cancelled',
    ]
  return []
}

export function transitionOrder(state, orderId, status) {
  const order = lookup(state.orders, orderId, 'Order')
  if (!allowedTransitions(order.status).includes(status))
    throw new Error('This order status transition is not allowed.')
  if (status === 'Cancelled') {
    // Pre-validate every restored value to prevent partial cancellation.
    const restored = order.lines.map((line) => {
      const product = lookup(state.products, line.productId, 'Product')
      return {
        product,
        stock: integer(product.stock + line.quantity, 'Available stock'),
      }
    })
    for (const { product, stock } of restored) product.stock = stock
  }
  order.status = status
}
