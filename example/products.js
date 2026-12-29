import {
  Box,
  Button,
  Heading,
  Input,
  Label,
  List,
  ListItem,
  Paragraph,
  RouterLink,
  RouterView,
  reactive,
  Widget,
} from '../dist/index.js'
import { fetchProducts } from './products-api.js'
import { styles } from './styles.js'

export default class Products extends Widget {
  #products = reactive([])
  #search = reactive('')
  #filtered = reactive(() => {
    const search = this.#search.value.trim().toLowerCase()
    return this.#products.value.filter((product) =>
      [
        product.name,
        product.category,
        product.sku,
      ].some((value) => value.toLowerCase().includes(search)),
    )
  })
  #status = reactive('loading')
  #request

  onMount() {
    if (this.#status.value !== 'ready') void this.#loadProducts()
  }

  onUnmount() {
    this.#request?.abort()
    this.#request = undefined
  }

  async #loadProducts() {
    this.#request?.abort()
    const request = new AbortController()
    this.#request = request
    this.#status.value = 'loading'
    try {
      const products = await fetchProducts({
        signal: request.signal,
      })
      if (request.signal.aborted) return
      this.#products.value = products
      this.#status.value = 'ready'
    } catch {
      if (!request.signal.aborted) this.#status.value = 'error'
    } finally {
      if (this.#request === request) this.#request = undefined
    }
  }

  render() {
    return new Box([
      new RouterView(),
      new Box([
        new Label('Search products').for('product-search').class(styles.form.label),
        new Input('search', this.#search, 'search')
          .id('product-search')
          .placeholder('Search by name, category or SKU')
          .class(styles.form.control),
      ]).class('max-w-md'),
      new Paragraph(() => {
        if (this.#status.value === 'loading') return 'Loading products…'
        if (this.#status.value === 'error') return 'Could not load products.'
        const count = this.#filtered.value.length
        return count === 0
          ? 'No products found.'
          : `${count} of ${this.#products.value.length} products`
      })
        .attr('role', 'status')
        .class(styles.text.muted)
        .class('text-sm'),
      new Button('Try again')
        .class(styles.button.secondary)
        .when(() => this.#status.value === 'error')
        .on('click', () => void this.#loadProducts()),
      new List(
        this.#filtered.map((product) =>
          new ListItem([
            new Heading(
              new RouterLink(product.name)
                .to('product-detail', {
                  params: {
                    id: product.id.value,
                  },
                })
                .class(styles.link.text),
              2,
            ).class(styles.text.heading),
            new Paragraph(product.category).class(styles.text.muted).class('text-sm'),
            new Paragraph(() => `Price: ${product.price.value.toFixed(2)}`).class(
              'mt-3 font-semibold',
            ),
            new Paragraph(() => `In stock: ${product.stock.value}`).class('text-sm'),
          ]).class(styles.surface.card),
        ),
      ).class('grid gap-4 sm:grid-cols-2 lg:grid-cols-3'),
    ]).class('space-y-4')
  }
}
