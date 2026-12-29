# Shared state

Use a `Store` when multiple widgets need to observe or change the same application state.

```ts
import { Box, Button, Store, Text } from '@jetset/jetset'

const store = new Store({
  count: 0,
})

const view = new Box([
  new Text(() => store.state.value.count),
  new Button('Increment').on('click', () => {
    store.update((state) => {
      state.count++
    })
  }),
]).style({
  display: 'flex',
  flexDirection: 'column',
})
```

`state` is a reactive reference. An update function groups related mutations into one batch.

## Persistence

```ts
import { Store } from '@jetset/jetset'

const preferences = new Store(
  {
    compact: false,
  },
  {
    key: 'preferences',
    storage: localStorage,
  },
)
```

Persistence restores a JSON snapshot at construction and synchronously writes changes to the supplied storage adapter. Optionally provide a `decode` function to validate or migrate saved data, and an `onError` function to handle serialization or storage errors.

Call `dispose()` to stop persistence subscriptions. The underlying state remains usable. Cross-tab synchronization is not implemented.

See the [profile example](https://github.com/cedricpierre/jetset/tree/main/example).
