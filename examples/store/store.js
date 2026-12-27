import { Store } from '@jetset/jetset'

export default new Store(
  {
    notebooks: 0,
    pens: 0,
  },
  {
    key: 'jetset-example-cart',
    storage: localStorage,
  },
)
