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
import { addProduct, adjustStock, money } from '../model.js'
import router from '../router.js'
import { state, store } from '../store.js'
import {
  attempt,
  field,
  getProduct,
  message,
  pageActions,
  panel,
  routeLink,
  searchInput,
  searchMatch,
  table,
} from '../ui.js'

export class Inventory extends Widget {
  search = reactive('')
  category = reactive('All')
  categories = reactive(() =>
    [
      ...new Set(state.value.products.map((product) => product.category)),
    ].sort(),
  )
  filtered = reactive(() =>
    state.value.products.filter(
      (product) =>
        (this.category.value === 'All' || product.category === this.category.value) &&
        searchMatch(this.search.value, [
          product.sku,
          product.name,
          product.category,
        ]),
    ),
  )

  render() {
    return new Box([
      pageActions(
        searchInput(this.search, 'Search inventory…'),
        new Select(
          'category',
          [
            new Option('All categories', 'All'),
            this.categories.map((category) => new Option(category, category)),
          ],
          this.category,
        ).attr('aria-label', 'Category'),
        routeLink('New product', 'product-new', undefined, 'primary'),
      ),
      panel(
        'Products',
        table(
          [
            'Product',
            'SKU',
            'Category',
            'Available',
            'Reorder',
            'Unit price',
            'Status',
          ],
          this.filtered.map(
            (product) =>
              new TableRow([
                new TableCell(
                  routeLink(product.name, 'product-detail', {
                    id: product.id.value,
                  }),
                ),
                new TableCell(product.sku),
                new TableCell(product.category),
                new TableCell(product.stock).class('numeric'),
                new TableCell(product.reorder).class('numeric'),
                new TableCell(() => money(product.price.value)).class('numeric'),
                new TableCell(
                  new Box(() =>
                    product.stock.value <= product.reorder.value ? 'Low stock' : 'In stock',
                  )
                    .tag('span')
                    .class(() =>
                      product.stock.value <= product.reorder.value
                        ? 'badge status-low'
                        : 'badge status-shipped',
                    ),
                ),
              ]),
          ),
          () => this.filtered.value.length === 0,
        ),
        new Text(() => `${this.filtered.value.length} products`).class('muted'),
      ),
    ]).class('page-stack')
  }
}

export class NewProduct extends Widget {
  draft = reactive({
    name: '',
    sku: '',
    category: '',
    price: '',
    cost: '',
    stock: '0',
    reorder: '10',
  })
  error = reactive('')

  render() {
    const { name, sku, category, price, cost, stock, reorder } = this.draft
    return panel(
      'Product information',
      new Form([
        new Box([
          field('Product name', name),
          field('SKU', sku),
          field('Category', category),
          field('Unit price', price, 'number', {
            min: '0',
            step: '0.01',
          }),
          field('Unit cost', cost, 'number', {
            min: '0',
            step: '0.01',
          }),
          field('Opening stock', stock, 'number', {
            min: '0',
            step: '1',
          }),
          field('Reorder threshold', reorder, 'number', {
            min: '0',
            step: '1',
          }),
        ]).class('fields'),
        message(this.error),
        new Box([
          new Button('Create product').type('submit').class('primary'),
          routeLink('Cancel', 'products'),
        ]).class('form-actions'),
      ])
        .on('submit', (event) => {
          event.preventDefault()
          attempt(this.error, () => {
            let product
            store.update((data) => {
              product = addProduct(data, this.draft.value)
            })
            router.navigate({
              name: 'product-detail',
              params: {
                id: product.id,
              },
            })
          })
        })
        .class('form'),
      routeLink('Back to inventory', 'products'),
    )
  }
}

export class ProductDetail extends Widget {
  quantity = reactive('10')
  notice = reactive('')
  product = reactive(() => getProduct(router.current.value.params.id))

  render() {
    return new Box([
      () => {
        const product = this.product.value
        if (!product) return new Paragraph('Product not found.')
        return new Box([
          panel(
            product.name,
            new Box([
              new Box([
                new Paragraph('SKU').class('metric-label'),
                new Text(product.sku),
                new Paragraph('Category').class('metric-label'),
                new Text(product.category),
                new Paragraph('Sale price').class('metric-label'),
                new Text(() => money(product.price)),
                new Paragraph('Unit cost').class('metric-label'),
                new Text(() => money(product.cost)),
              ]).class('detail-grid'),
              new Box([
                new Paragraph('Available stock').class('metric-label'),
                new Text(() => product.stock).class('metric-value'),
                new Paragraph(() => `Reorder level: ${product.reorder}`).class('muted'),
              ]).class('metric'),
            ]).class('detail-content'),
            routeLink('Back to inventory', 'products'),
          ),
          panel(
            'Adjust inventory',
            new Box([
              new Paragraph(
                'Record received stock or correct the available quantity. Orders reserve stock automatically.',
              ).class('muted'),
              new Label([
                new Text('Units'),
                new Input('adjustment', this.quantity, 'number').attr('min', '1').attr('step', '1'),
              ]).class('field'),
              new Box([
                new Button('Receive stock')
                  .class('primary')
                  .on('click', () => this.adjust(product.id, 1)),
                new Button('Remove stock').on('click', () => this.adjust(product.id, -1)),
              ]).class('form-actions'),
              message(this.notice),
            ]).class('form'),
          ),
        ]).class('page-stack')
      },
    ])
  }

  adjust(id, direction) {
    attempt(this.notice, () => {
      const quantity = Number(this.quantity.value)
      if (!Number.isSafeInteger(quantity) || quantity <= 0)
        throw new Error('Enter a positive whole number.')
      store.update((data) => adjustStock(data, id, direction * quantity))
      this.notice.value = 'Stock updated.'
    })
  }
}
