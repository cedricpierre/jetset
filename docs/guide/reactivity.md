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

## Derived values

Pass a getter to `reactive()` to create a read-only reference whose value is derived from reactive dependencies. The getter is evaluated lazily (on the first read), and its result is cached until a dependency changes.

```ts
const price = reactive(100)
const quantity = reactive(2)
const total = reactive(() => price.value * quantity.value)
const tax = reactive(() => total.value * 0.21)

const label = new Text(() => `Total: ${(total.value + tax.value).toFixed(2)}`)
quantity.value = 3
console.log(total.value) // 300
```

Multiple consumers share the cached result. Dependencies are collected automatically on each evaluation, including reads of other derived references. A change invalidates the cache immediately, even inside `batch()`, so subsequent reads never return an outdated value. The next read performs the calculation only if necessary. A getter should be pure and synchronous; perform side effects in `watch()` instead.

The reference itself is read-only in TypeScript and at runtime. It does not recursively freeze the object or array returned by the getter; treat derived results as data to read, not mutate. A derived object exposes its result through `.value`. A derived array also supports reactive `.map()`, preserving mapped content for retained items.

```ts
const users = reactive([
  {
    name: 'Ada',
  },
  {
    name: 'Bob',
  },
])
const search = reactive('')
const filtered = reactive(() =>
  users.value.filter((user) => user.name.toLowerCase().includes(search.value.toLowerCase())),
)

const view = new Box(filtered.map((user) => new Text(user.name))).style({
  display: 'flex',
  flexDirection: 'column',
})
search.value = 'bob'
```

Both writable and derived references are recognized by `isReactive()`. Use `isWritableReactive()` to check whether a reference can be assigned to. Bindings to derived references update the DOM but never write back to the derived value (including form inputs). To store a function as data rather than interpret it as a getter, keep it in a plain record such as `reactive({ handler })`.

## Objects

Every field of a plain object exposes a writable reference, whether it contains a primitive or another plain object. Follow the field path without `.value` to pass the reference to a widget. Use `.value` at the end of the path to read or replace the data there.

```ts
import { Input, reactive } from '@jetset/jetset'

const profile = reactive({
  name: 'cedric',
  address: {
    city: 'paris',
  },
})

const name = profile.name // Reference to a string
const address = profile.address // Reference to an object
const city = profile.address.city // Reference to a string
const cityInput = new Input('city', city)

name.value = 'Cedric'
city.value = 'lyon'
address.value = {
  city: 'nantes',
} // cityInput now shows "nantes"
```

References stay linked when an enclosing object is replaced. Use `profile.value` to read or replace the whole profile, or `profile.value.address.city` to access the string directly through the data object. The name `value` is reserved for accessing the data at each reference.

## Arrays

Reactive array roots expose `.value` for native JavaScript array operations and `.map()` for reactive content.

```ts
import { Box, reactive, Text } from '@jetset/jetset'

const users = reactive([
  {
    name: 'Ada',
  },
  {
    name: 'Bob',
  },
])

const view = new Box(users.map((u) => new Text(u.name))).style({
  display: 'flex',
  flexDirection: 'column',
})

const bob = users.value[1]
if (bob) bob.name = 'Robert'
users.value.reverse()
```

Mapped plain-record fields are typed as their value or a reactive binding. Use `isReactive()` to narrow a field before accessing its `.value`, or read the underlying plain field through `users.value`. The wrapper itself has no native array indices, length or methods such as `filter()` or `push()`. Mutate `users.value` instead of a retained raw array.

Use [reactive .map()](control-flow.md) to preserve the content associated with an object when its position in a list changes. Pass an optional property name or selector, such as `users.map(user => new Text(user.name), "id")`, to retain plain-record content across immutable replacements by key.

## Observe and batch changes

`watch()` has two forms. Choose a source-and-callback watcher when you want to explicitly control what triggers the callback, or a single-function watcher when you want Jetset to discover dependencies automatically.

### Watch an explicit source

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

A source can be a reactive reference or a getter that returns a derived value. The callback normally runs only when the source's value changes (using `Object.is` for comparison), and receives the new and previous values. Reactive reads inside the callback do not become additional dependencies.

```ts
const firstName = reactive('Ada')
const lastName = reactive('Lovelace')

// Only firstName triggers this callback. Reading lastName here does not subscribe to it.
watch(firstName, (first) => {
  console.log(first, lastName.value)
})

// Both references are tracked because the getter reads both values.
watch(
  () => `${firstName.value} ${lastName.value}`,
  (fullName, previous) => {
    console.log(previous, fullName)
  },
)
```

### Watch an effect with automatic dependencies

Pass a single function to `watch()` to run an effect immediately and rerun it whenever one of its tracked reactive properties changes. There is no separate source or previous-value argument.

```ts
const stop = watch(() => {
  console.log(firstName.value, lastName.value)
})

firstName.value = 'Grace' // reruns the effect
lastName.value = 'Hopper' // reruns it again
stop()
```

Jetset does not inspect the function's source code or its closure. Instead, it executes the function while its effect is active. Reactive `Proxy` getters register each property read as a dependency in the engine's `WeakMap`-based registry. Proxy setters notify the effects subscribed to the changed properties. The same mechanism also powers reactive functions passed to widgets.

Dependencies are collected again on every execution, so they can change with conditional logic:

```ts
const enabled = reactive(true)
const name = reactive('Ada')

watch(() => {
  if (enabled.value) {
    console.log(name.value)
  }
})

enabled.value = false // reruns and removes the dependency on name
name.value = 'Grace' // does not rerun this effect
```

Only reactive reads during synchronous execution are tracked. For example, reads after an `await` are not collected by a single-function watcher. Use an explicit source when an asynchronous operation needs to react to particular values.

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

Watchers run synchronously. `batch()` combines notifications, and the disposer returned by either form of `watch()` releases its subscriptions. Watchers created inside managed widget lifecycle callbacks are also disposed automatically when the widget unmounts.

For a practical example of a watcher that derives a filtered reactive array and preserves the identity of rendered results, see [reactive filtering and search](control-flow.md#reactive-filtering-and-search).

## Tracking boundaries

The engine tracks nested plain data, array indices, lengths and key changes. Class instances and native collections such as Map and Set are treated as opaque values. Replace the reactive reference to notify observers of changes to opaque values. Native proxy invariants still apply, and mutations through retained raw objects do not notify subscribers.

The development guide describes the [module boundaries](../development.md#module-boundaries).
