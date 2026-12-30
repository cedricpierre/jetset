# Lists and conditional content

Use JavaScript arrays for ordinary composition and reactive array `.map()` and the core function `when()` for dynamic content. Neither creates an HTML wrapper.

## Preserve list identity

```ts
import { Box, reactive, Text, Heading } from '@jetset/jetset'

const users = reactive([
  {
    name: 'Ada',
  },
  {
    name: 'Bob',
  },
])

const view = new Box([
  new Heading('Users'),
  users.map((u) => new Text(u.name)),
]).style({
  display: 'flex',
  flexDirection: 'column',
})
```

The factory runs for new occurrences in the collection. Each subscription maintains its own Map of retained entries, using object identity or primitive values by default, with an index for each occurrence. Jetset reuses the result while the same item remains in the collection.

| Change                                            | Result                           |
| ------------------------------------------------- | -------------------------------- |
| Modify an existing reactive name                  | Update text only                 |
| Append an object                                  | Create its content               |
| Reverse or sort existing objects                  | Move their mounted content       |
| Remove an object                                  | Unmount its content              |
| Replace an object with a new reference (no key)   | Mount new content for that entry |
| Replace a plain record with the same explicit key | Rebind its existing content      |

Repeated references and primitive values are supported. Each occurrence receives its own factory result. Duplicate occurrences of the same reference are matched at the same index first, then remaining occurrences are matched in their previous order. A moved item keeps its widget even if its index changes.

Without a key, an immutable replacement with the same application-level ID still has a different object identity. A factory must return distinct widget instances for occurrences that are displayed simultaneously.

### Optional keys for immutable data

Pass a property name or a selector as the second argument of `.map(factory, key?)` to identify records by their logical identifier instead of their reference:

```ts
const users = reactive([
  {
    id: 1,
    name: 'Ada',
  },
  {
    id: 2,
    name: 'Bob',
  },
])

const list = new Box(users.map((user) => new Text(user.name), 'id'))

// Same strategy using a selector:
// users.map((user) => new Text(user.name), user => user.id)

users.value = [
  {
    id: 2,
    name: 'Robert',
  },
  {
    id: 1,
    name: 'Ann',
  },
]
```

Both widgets retain their instances, DOM nodes and local state, including when their positions change. Captured plain-record field bindings follow the replacement record, and writable fields update the current source object. The selector receives the source data item, not the mapped row facade. Use a selector for composite keys, for example ``user => `${user.companyId}:${user.id}```. A selector can also return a reactive reference; Jetset resolves and tracks its value.

- Explicit keys are strings, numbers or symbols, unique within a projection. Duplicate or invalid keys throw before reconciliation.
- Key changes create a new entry. Removed entries are unmounted and released; reinserting a removed key creates new content.
- Without a key, selection still uses the original item and occurrence index, and duplicate references and primitive values are allowed.
- Plain-record bindings follow replacement records, not arbitrary values captured as static snapshots inside the factory. Native primitives, arrays, functions and class instances retain their native shape: if a different value has the same key but cannot be rebound, that entry is recreated.
- Keyed mappings also work on derived reactive arrays. Each subscription has its own entries and bindings.

The factory can return multiple children or nested reactive mappings. The optional second **factory callback** argument is a read-only reactive index (distinct from the optional key passed to `.map()`):

```ts
users.map((u, index) => [
  new Text(() => index.value + 1),
  new Text(u.name),
])
```

Index bindings update on reordering without recreating the widgets. Sparse arrays retain their actual indices and skip holes.

## Native map

All ordinary array operations use `.value`, including native `map()`, `filter()`, `push()` and `sort()`.

```ts
const names = users.value.map((u) => u.name)
const filtered = users.value.filter((u) => u.name.startsWith('A'))
```

For a live filtered view, use a reactive content expression, for example `() => users.value.filter((u) => u.name.startsWith('A')).map((u) => new Text(u.name))`. Such expressions rebuild their content when their dependencies change. The reactive root's `.map()` is the identity-preserving projection.

## Reactive filtering and search

To filter a list without recreating the widgets for records that remain matched, derive a read-only reactive array with `reactive(getter)`. This uses native JavaScript `filter()` on the source's `.value` and Jetset's reactive `.map()` on the result.

```ts
import { Box, Input, reactive, Text } from '@jetset/jetset'

interface User {
  name: string
}

const users = reactive<User[]>([
  {
    name: 'Ada',
  },
  {
    name: 'Bob',
  },
  {
    name: 'Cam',
  },
])

const search = reactive('')
const filtered = reactive(() => {
  const query = search.value.trim().toLowerCase()
  return users.value.filter((user) => user.name.toLowerCase().includes(query))
})

const view = new Box([
  new Input('search', search, 'search').attr('aria-label', 'Search users'),
  filtered.map((user) => new Text(user.name)),
]).style({
  display: 'flex',
  flexDirection: 'column',
})
```

The input binds to `search` in both directions. The derived array is calculated on demand and automatically tracks the search, the source array's structure and the names read by the filter. Adding, removing or renaming users therefore updates the results even if the search text has not changed. All consumers share the cached result.

The filtered array contains the same object references as the source array. As the results change, Jetset keeps the widgets for records that remain matched, creates widgets for newly matched records and unmounts records that no longer match. If a removed record matches again later, it gets new content. No explicit keys are needed.

Calling `reactive(users.value.filter(...))` alone creates a snapshot of the matching records; it does not re-run the filter when its dependencies change.

If only changes to the query should trigger filtering, a writable array and an explicit watcher are still supported:

```ts
import { watch } from '@jetset/jetset'

const manuallyFiltered = reactive<User[]>([])
const stopSearch = watch(
  search,
  (query) => {
    manuallyFiltered.value = users.value.filter((user) =>
      user.name.toLowerCase().includes(query.toLowerCase()),
    )
  },
  {
    immediate: true,
  },
)
```

The source-and-callback form tracks only `search`, so changing the users independently will not recalculate this manually filtered collection. Call `stopSearch()` when the watcher is no longer needed. Prefer a derived array when the result should automatically follow all of its inputs.

## Conditional content

```ts
import { Box, reactive, Text, when } from '@jetset/jetset'

const loading = reactive(true)

const view = new Box(
  when(
    loading,
    () => new Text('Loading'),
    () => new Text('Ready'),
  ),
)
```

The condition can be a boolean, a reactive boolean or a predicate. Branches accept values or lazy factory functions. The optional third argument provides fallback content. If no fallback is supplied, the false branch produces no content.

A branch factory runs when the conditional expression is evaluated and that branch is selected. Prefer a stable content instance when its identity must survive a condition that remains true.

The standalone `when()` controls the lifecycle of its selected content, including widgets, arrays and mapped content. Prefer a factory such as `when(visible, () => new Text("Visible"))` so hidden widgets are not constructed. The former widget `.when()` modifier is no longer needed.
