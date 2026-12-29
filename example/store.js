import { Store } from '../dist/index.js'
import { initialState } from './model.js'

function storage() {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

const adapter = storage()
export const store = new Store(
  initialState(),
  adapter
    ? {
        key: 'jetset.erp.v1',
        storage: adapter,
        decode(value) {
          if (
            !value ||
            !Array.isArray(value.products) ||
            !Array.isArray(value.customers) ||
            !Array.isArray(value.orders) ||
            !Number.isSafeInteger(value.nextProduct) ||
            !Number.isSafeInteger(value.nextCustomer) ||
            !Number.isSafeInteger(value.nextOrder)
          ) {
            throw new Error('Invalid mock ERP data')
          }
          return value
        },
      }
    : undefined,
)

export const state = store.state

export function resetDemo() {
  state.value = initialState()
}
