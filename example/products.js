import { Box, Button, Input, Label, Link, reactive, Widget, watch } from '../dist/index.js'
import { fetchProducts } from './products-api.js'
import { styles } from './styles.js'

export default class Products extends Widget {
  #products = reactive([])
  #filtered = reactive([])
  #search = reactive('')
  #status = reactive('loading')
  #request

  onMount() {
    watch(
      () => {
        const search = this.#search.value.trim().toLowerCase()
        return this.#products.value.filter((product) =>
          [
            product.name,
            product.category,
            product.sku,
          ].some((value) => value.toLowerCase().includes(search)),
        )
      },
      (products) => {
        this.#filtered.value = products
      },
      {
        immediate: true,
      },
    )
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
      new Box([
        new Label('Search products').for('product-search').class(styles.form.label),
        new Input('search', this.#search, 'search')
          .id('product-search')
          .placeholder('Search by name, category or SKU')
          .class(styles.form.control),
      ]).class('max-w-md'),
      new Box(() => {
        if (this.#status.value === 'loading') return 'Loading products…'
        if (this.#status.value === 'error') return 'Could not load products.'
        const count = this.#filtered.value.length
        return count === 0
          ? 'No products found.'
          : `${count} of ${this.#products.value.length} products`
      })
        .tag('p')
        .attr('role', 'status')
        .class(styles.text.muted)
        .class('text-sm'),
      new Button('Try again')
        .class(styles.button.secondary)
        .when(() => this.#status.value === 'error')
        .on('click', () => void this.#loadProducts()),
      new Box(
        this.#filtered.map((product) =>
          new Box([
            new Box(
              new Link(product.name)
                .to('product-detail', {
                  params: {
                    id: product.id.value,
                  },
                })
                .class(styles.link.text),
            )
              .tag('h2')
              .class(styles.text.heading),
            new Box(product.category).tag('p').class(styles.text.muted).class('text-sm'),
            new Box(() => `Price: ${product.price.value.toFixed(2)}`)
              .tag('p')
              .class('mt-3 font-semibold'),
            new Box(() => `In stock: ${product.stock.value}`).tag('p').class('text-sm'),
          ])
            .tag('li')
            .class(styles.surface.card),
        ),
      )
        .tag('ul')
        .class('grid gap-4 sm:grid-cols-2 lg:grid-cols-3'),
    ]).class('space-y-4')
  }
}
