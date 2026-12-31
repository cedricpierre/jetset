import {
  Box,
  Button,
  Form,
  Input,
  Label,
  Option,
  Paragraph,
  reactive,
  Select,
  TableCell,
  TableRow,
  Text,
  Widget,
} from '../../dist/index.js'
import {
  allowedTransitions,
  createOrder,
  money,
  orderTotal,
  statuses,
  transitionOrder,
} from '../model.js'
import router from '../router.js'
import { state, store } from '../store.js'
import {
  attempt,
  badge,
  customerName,
  getOrder,
  getProduct,
  message,
  orderRows,
  pageActions,
  panel,
  productName,
  routeLink,
  searchInput,
  searchMatch,
  selectField,
  table,
} from '../ui.js'

export class Orders extends Widget {
  search = reactive('')
  status = reactive('All')
  filtered = reactive(() =>
    state.value.orders.filter(
      (order) =>
        (this.status.value === 'All' || order.status === this.status.value) &&
        searchMatch(this.search.value, [
          order.id,
          customerName(order.customerId),
          order.status,
        ]),
    ),
  )

  render() {
    return new Box([
      pageActions(
        searchInput(this.search, 'Search sales orders…'),
        new Select(
          'status',
          [
            'All',
            ...statuses,
          ].map((status) => new Option(status === 'All' ? 'All statuses' : status, status)),
          this.status,
        ).attr('aria-label', 'Status'),
        routeLink('New order', 'order-new', undefined, 'primary'),
      ),
      panel(
        'Sales orders',
        table(
          [
            'Order',
            'Customer',
            'Date',
            'Status',
            'Total',
          ],
          orderRows(this.filtered),
          () => this.filtered.value.length === 0,
        ),
        new Text(() => `${this.filtered.value.length} orders`).class('muted'),
      ),
    ]).class('page-stack')
  }
}

export class NewOrder extends Widget {
  customer = reactive('')
  product = reactive('')
  quantity = reactive('1')
  cart = reactive([])
  customers = reactive(() => state.value.customers)
  products = reactive(() => state.value.products)
  error = reactive('')
  total = reactive(() =>
    this.cart.value.reduce(
      (sum, line) => sum + line.quantity * (getProduct(line.productId)?.price ?? 0),
      0,
    ),
  )

  addLine() {
    attempt(this.error, () => {
      const product = getProduct(this.product.value)
      const quantity = Number(this.quantity.value)
      if (!product || !Number.isSafeInteger(quantity) || quantity < 1)
        throw new Error('Choose a product and a positive whole quantity.')
      const line = this.cart.value.find((item) => item.productId === product.id)
      if ((line?.quantity ?? 0) + quantity > product.stock)
        throw new Error(`Only ${product.stock} units available.`)
      if (line) line.quantity += quantity
      else
        this.cart.value.push({
          productId: product.id,
          quantity,
        })
      this.quantity.value = '1'
    })
  }

  render() {
    return panel(
      'Create sales order',
      new Form([
        selectField('Customer', this.customer, [
          new Option('Choose a customer', ''),
          this.customers.map((customer) => new Option(customer.name, customer.id)),
        ]),
        new Box([
          selectField('Product', this.product, [
            new Option('Choose a product', ''),
            this.products.map(
              (product) =>
                new Option(
                  () => `${product.name.value} · ${product.stock.value} available`,
                  product.id,
                ),
            ),
          ]),
          new Label([
            new Text('Quantity'),
            new Input('quantity', this.quantity, 'number').attr('min', '1').attr('step', '1'),
          ]).class('field'),
          new Button('Add line').class('secondary').on('click', () => this.addLine()),
        ]).class('line-entry'),
        table(
          [
            'Product',
            'Quantity',
            'Unit price',
            'Line total',
            '',
          ],
          this.cart.map(
            (line) =>
              new TableRow([
                new TableCell(() => productName(line.productId.value)),
                new TableCell(line.quantity).class('numeric'),
                new TableCell(() => money(getProduct(line.productId.value)?.price ?? 0)).class(
                  'numeric',
                ),
                new TableCell(() =>
                  money((getProduct(line.productId.value)?.price ?? 0) * line.quantity.value),
                ).class('numeric'),
                new TableCell(
                  new Button('Remove').class('small').on('click', () => {
                    const index = this.cart.value.findIndex(
                      (item) => item.productId === line.productId.value,
                    )
                    if (index >= 0) this.cart.value.splice(index, 1)
                  }),
                ),
              ]),
          ),
          () => this.cart.value.length === 0,
        ),
        new Box([
          new Text('Order total'),
          new Text(() => money(this.total.value)).class('metric-value'),
        ]).class('total'),
        message(this.error),
        new Box([
          new Button('Create & reserve stock')
            .attr('type', 'submit')
            .class('primary')
            .attr('disabled', () => !this.customer.value || !this.cart.value.length),
          routeLink('Cancel', 'orders'),
        ]).class('form-actions'),
      ])
        .class('form')
        .on('submit', (event) => {
          event.preventDefault()
          attempt(this.error, () => {
            let order
            store.update((data) => {
              order = createOrder(data, this.customer.value, this.cart.value)
            })
            this.cart.value = []
            router.navigate({
              name: 'order-detail',
              params: {
                id: order.id,
              },
            })
          })
        }),
      routeLink('Back to orders', 'orders'),
    )
  }
}

export class OrderDetail extends Widget {
  order = reactive(() => getOrder(router.current.value.params.id))
  error = reactive('')

  render() {
    return new Box(() => {
      const order = this.order.value
      if (!order) return new Paragraph('Order not found.')
      return new Box([
        panel(
          order.id,
          new Box([
            new Box([
              new Paragraph('Customer').class('metric-label'),
              routeLink(customerName(order.customerId), 'customer-detail', {
                id: order.customerId,
              }),
              new Paragraph('Order date').class('metric-label'),
              new Text(order.date),
              new Paragraph('Status').class('metric-label'),
              badge(order.status),
            ]).class('detail-grid'),
            table(
              [
                'Product',
                'Quantity',
                'Unit price',
                'Line total',
              ],
              order.lines.map(
                (line) =>
                  new TableRow([
                    new TableCell(
                      routeLink(productName(line.productId), 'product-detail', {
                        id: line.productId,
                      }),
                    ),
                    new TableCell(line.quantity).class('numeric'),
                    new TableCell(money(line.unitPrice)).class('numeric'),
                    new TableCell(money(line.quantity * line.unitPrice)).class('numeric'),
                  ]),
              ),
            ),
            new Box([
              new Text('Order total'),
              new Text(() => money(orderTotal(order))).class('metric-value'),
            ]).class('total'),
            new Box(() =>
              allowedTransitions(order.status).map((status) =>
                new Button(
                  status === 'Cancelled'
                    ? 'Cancel order'
                    : status === 'Confirmed'
                      ? 'Confirm order'
                      : 'Mark shipped',
                )
                  .class(status === 'Cancelled' ? 'danger' : 'primary')
                  .on('click', () =>
                    attempt(this.error, () =>
                      store.update((data) => transitionOrder(data, order.id, status)),
                    ),
                  ),
              ),
            ).class('form-actions'),
            message(this.error),
          ]).class('form'),
          routeLink('Back to orders', 'orders'),
        ),
      ]).class('page-stack')
    })
  }
}
