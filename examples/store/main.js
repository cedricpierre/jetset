import { Application, Button, Column, Paragraph, Row, Title } from '@jetset/jetset'

import store from './store.js'

const controls = new Row([
  new Button('Add notebook ($5)').on('click', () => {
    store.update((state) => {
      state.notebooks += 1
    })
  }),
  new Button('Add pen ($2)').on('click', () => {
    store.update((state) => {
      state.pens += 1
    })
  }),
  new Button('Empty cart').on('click', () => {
    store.update((state) => {
      state.notebooks = 0
      state.pens = 0
    })
  }),
]).style({
  gap: '0.5rem',
  flexWrap: 'wrap',
})

const summary = new Paragraph(() => {
  const { notebooks, pens } = store.state.value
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
