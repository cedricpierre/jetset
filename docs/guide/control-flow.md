# Lists and conditional content

Use JavaScript arrays for ordinary composition and the core functions `repeater()` and `when()` for dynamic content. Neither function creates an HTML wrapper.

## Preserve list identity

```ts
import { Column, reactive, repeater, Text, Title } from '@jetset/jetset'

const users = reactive([
  {
    name: 'Ada',
  },
  {
    name: 'Bob',
  },
])

const view = new Column([
  new Title('Users'),
  repeater(users, (u) => new Text(u.name)),
])
```

The factory runs for new occurrences in the collection. Each subscription maintains its own cache, using item identity and occurrence. Jetset reuses the result while the same item remains in the collection.

| Change                                 | Result                           |
| -------------------------------------- | -------------------------------- |
| Modify an existing reactive name       | Update text only                 |
| Append an object                       | Create its content               |
| Reverse or sort existing objects       | Move their mounted content       |
| Remove an object                       | Unmount its content              |
| Replace an object with a new reference | Mount new content for that entry |

Repeated references and primitive values are supported. Each occurrence receives its own factory result. Duplicate occurrences of the same reference are matched in occurrence order.

An immutable replacement with the same application-level ID still has a different object identity. No explicit widget key is needed. A factory must return distinct widget instances for occurrences that are displayed simultaneously.

The factory can return multiple children or other repeater results. A function returning an array can also provide a derived collection.

## Native map

A normal expression such as `users.map((u) => new Text(u.name))` creates new widgets whenever the map runs. A field binding can still update independently, but structural changes rebuild the expression's content. Use `repeater()` when preserving children through structural changes matters.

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

The widget `.when()` modifier controls the lifecycle of a single widget. The standalone `when()` can select arbitrary content, including arrays and repeaters.
