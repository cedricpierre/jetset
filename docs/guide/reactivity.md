# Reactivity

`reactive()` is the single entry point for reactive data. Primitives, arrays and plain records share the same tracking engine. Core has no DOM dependency.

## Primitives

```ts
import { reactive, Text } from '@jetset/jetset'

const count = reactive(0)
const label = new Text(count)

count.value++
```

The reference remains stable while its value changes. Widgets with compatible reactive bindings subscribe to the reference.

## Objects

Plain object fields expose writable references. They can be passed directly to widgets.

```ts
import { reactive, Text } from '@jetset/jetset'

const user = reactive({
  name: 'Ada',
})

const label = new Text(user.name)
user.name.value = 'Robert'
user.value.name = 'Grace'
```

The whole object can be read or replaced through `.value`. A property reference follows replacement of the root record.

## Arrays

Reactive array roots expose native array operations as well as `.value`.

```ts
import { Column, reactive, repeater, Text } from '@jetset/jetset'

const users = reactive([
  {
    name: 'Ada',
  },
  {
    name: 'Bob',
  },
])

const view = new Column(repeater(users, (u) => new Text(u.name)))

const bob = users[1]
if (bob) bob.name = 'Robert'
users.reverse()
```

Array row fields are typed as their value or a reactive binding. Use `isReactive()` to narrow a field before accessing its `.value`, or read the underlying plain field through `users.value`. Native array methods remain available. Mutate the reactive array or its reactive value view instead of a retained raw array.

Use [repeater()](control-flow.md) to preserve the content associated with an object when its position in a list changes.

## Observe and batch changes

```ts
import { batch, reactive, watch } from '@jetset/jetset'

const count = reactive(0)
const stop = watch(count, (value, previous) => {
  console.log(previous, value)
})

batch(() => {
  count.value++
  count.value++
})

stop()
```

Watchers run synchronously. A source-and-callback watcher tracks the source rather than incidental reads in the callback. A single-function watcher tracks reactive reads during its execution and runs initially. `batch()` combines notifications, and the disposer returned by `watch()` releases the subscriptions.

## Tracking boundaries

The engine tracks nested plain data, array indices, lengths and key changes. Class instances and native collections such as Map and Set are treated as opaque values. Replace the reactive reference to notify observers of changes to opaque values. Native proxy invariants still apply, and mutations through retained raw objects do not notify subscribers.

The development guide describes the [module boundaries](../development.md#module-boundaries).
