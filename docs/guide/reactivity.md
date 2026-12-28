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

Reactive array roots expose `.value` for native JavaScript array operations and `.map()` for reactive content.

```ts
import { Column, reactive, Text } from '@jetset/jetset'

const users = reactive([
  {
    name: 'Ada',
  },
  {
    name: 'Bob',
  },
])

const view = new Column(users.map((u) => new Text(u.name)))

const bob = users.value[1]
if (bob) bob.name = 'Robert'
users.value.reverse()
```

Mapped plain-record fields are typed as their value or a reactive binding. Use `isReactive()` to narrow a field before accessing its `.value`, or read the underlying plain field through `users.value`. The wrapper itself has no native array indices, length or methods such as `filter()` or `push()`. Mutate `users.value` instead of a retained raw array.

Use [reactive .map()](control-flow.md) to preserve the content associated with an object when its position in a list changes.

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

### Vue-style watch options

`watch(source, callback, { immediate: true })` invokes the callback during registration, with `previous === undefined` on its first call. By default, source watchers are shallow: nested changes are only observed when the getter explicitly reads those properties.

```ts
const user = reactive({
  profile: {
    name: 'Ada',
  },
})
const stopDeep = watch(
  user,
  (current, previous) => {
    console.log(current.profile.name, previous?.profile.name)
  },
  {
    immediate: true,
    deep: true,
  },
)

user.value.profile.name = 'Grace' // triggers the deep watcher
stopDeep()
```

`deep: true` traverses nested plain objects and arrays to track changes, including added or removed keys. `deep: 2` limits the traversal to two object levels (as in Vue 3.5+). On an in-place mutation, both callback arguments refer to the same live object; no historical snapshot is created. Jetset does not automatically make direct reactive-object watchers deep, because its public `Reactive<T>` wrapper also represents scalar refs. Set `deep: true` explicitly. Class instances and native collections remain opaque.

Watchers run synchronously. A source-and-callback watcher tracks the source rather than incidental reads in the callback. A single-function watcher tracks reactive reads during its execution and runs initially. `batch()` combines notifications, and the disposer returned by `watch()` releases the subscriptions.

For a practical example of a watcher that derives a filtered reactive array and preserves the identity of rendered results, see [reactive filtering and search](control-flow.md#reactive-filtering-and-search).

## Tracking boundaries

The engine tracks nested plain data, array indices, lengths and key changes. Class instances and native collections such as Map and Set are treated as opaque values. Replace the reactive reference to notify observers of changes to opaque values. Native proxy invariants still apply, and mutations through retained raw objects do not notify subscribers.

The development guide describes the [module boundaries](../development.md#module-boundaries).
