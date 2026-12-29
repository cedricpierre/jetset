import {
  Box,
  Button,
  Heading,
  Paragraph,
  RouterLink,
  reactive,
  Widget,
  watch,
} from '../dist/index.js'
import { fetchProduct } from './products-api.js'
import router from './router.js'
import { styles } from './styles.js'

class ProductDetail extends Widget {
  #product

  constructor(product) {
    super()
    this.#product = product
  }

  render() {
    const { name, description, price, category, stock, sku, rating } = this.#product
    const details = {
      Price: price.toFixed(2),
      Category: category,
      Stock: stock,
      SKU: sku,
      Rating: `${rating.rate} / 5 (${rating.count} reviews)`,
    }
    return new Box([
      new Heading(name, 2).class(styles.text.heading),
      new Paragraph(description).class('mt-2').class(styles.text.muted),
      new Box(
        Object.entries(details).map(
          ([label, value]) =>
            new Box([
              new Box(label).tag('dt').class('font-medium'),
              new Box(value).tag('dd'),
            ]),
        ),
      )
        .tag('dl')
        .class('mt-4 grid gap-3 sm:grid-cols-2'),
    ]).class(styles.surface.card)
  }
}

export default class ProductDetailPage extends Widget {
  #product = reactive(null)
  #status = reactive('loading')
  #request

  onMount() {
    watch(
      () =>
        router.current.value.name === 'product-detail' ? router.current.value.params.id : undefined,
      (id) => {
        if (id !== undefined) void this.#loadProduct(id)
      },
      {
        immediate: true,
      },
    )
  }

  onUnmount() {
    this.#request?.abort()
    this.#request = undefined
  }

  async #loadProduct(id) {
    this.#request?.abort()
    const request = new AbortController()
    this.#request = request
    this.#status.value = 'loading'
    this.#product.value = null
    try {
      const product = await fetchProduct(id, {
        signal: request.signal,
      })
      if (request.signal.aborted) return
      this.#product.value = product
      this.#status.value = product ? 'ready' : 'not-found'
    } catch {
      if (!request.signal.aborted) this.#status.value = 'error'
    } finally {
      if (this.#request === request) this.#request = undefined
    }
  }

  render() {
    return new Box([
      new RouterLink('Back to products').to('products').class(styles.link.text),
      new Paragraph(() => {
        if (this.#status.value === 'loading') return 'Loading product details…'
        if (this.#status.value === 'error') return 'Could not load product details.'
        if (this.#status.value === 'not-found') return 'Product not found.'
        return null
      })
        .attr('role', 'status')
        .class(styles.text.muted),
      new Button('Try again')
        .class(styles.button.secondary)
        .when(() => this.#status.value === 'error')
        .on('click', () => void this.#loadProduct(router.current.value.params.id)),
      () => (this.#product.value ? new ProductDetail(this.#product.value) : null),
    ]).class('space-y-4')
  }
}
