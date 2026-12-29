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

The factory runs for new occurrences in the collection. Each subscription maintains its own cache, using a WeakMap for object identity and a Map for primitive values, with an index for each occurrence. Jetset reuses the result while the same item remains in the collection.

| Change                                 | Result                           |
| -------------------------------------- | -------------------------------- |
| Modify an existing reactive name       | Update text only                 |
| Append an object                       | Create its content               |
| Reverse or sort existing objects       | Move their mounted content       |
| Remove an object                       | Unmount its content              |
| Replace an object with a new reference | Mount new content for that entry |

Repeated references and primitive values are supported. Each occurrence receives its own factory result. Duplicate occurrences of the same reference are matched at the same index first, then remaining occurrences are matched in their previous order. A moved item keeps its widget even if its index changes.

An immutable replacement with the same application-level ID still has a different object identity. No explicit widget key is needed. A factory must return distinct widget instances for occurrences that are displayed simultaneously.

The factory can return multiple children or nested reactive mappings. The optional second argument is a read-only reactive index:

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

The widget `.when()` modifier controls the lifecycle of a single widget. The standalone `when()` can select arbitrary content, including arrays and mapped content.
