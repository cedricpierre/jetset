import { Application, Button, Column, Paragraph, Row, Store, Title } from '@jetset/jetset'

const cart = new Store(
  { notebooks: 0, pens: 0 },
  { key: 'jetset-example-cart', storage: localStorage },
)

const controls = new Row([
  new Button('Add notebook ($5)').on('click', () => {
    cart.update((state) => {
      state.notebooks += 1
    })
  }),
  new Button('Add pen ($2)').on('click', () => {
    cart.update((state) => {
      state.pens += 1
    })
  }),
  new Button('Empty cart').on('click', () => {
    cart.update((state) => {
      state.notebooks = 0
      state.pens = 0
    })
  }),
]).style({ gap: '0.5rem', flexWrap: 'wrap' })

const summary = new Paragraph(() => {
  const { notebooks, pens } = cart.state.value
  return `Notebooks: ${notebooks} · Pens: ${pens} · Total: $${notebooks * 5 + pens * 2}`
}).attr('aria-live', 'polite')

new Application(
  new Column([
    new Title('Shopping cart'),
    new Paragraph('Add items, then reload the page to see the cart restored from local storage.'),
    controls,
    summary,
  ]),
).mount('#app')
