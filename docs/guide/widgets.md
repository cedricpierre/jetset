# Widgets and composition

A widget describes an interface element with an explicit mount and unmount lifecycle. Create widget instances with TypeScript constructors.

```ts
import { Box, Button, Column, Row, Text, Title } from '@jetset/jetset'

const card = new Box([
  new Column([
    new Title('Account'),
    new Row([
      new Text('Profile'),
      new Button('Open'),
    ]),
  ]),
])
```

## Content

A widget accepts other widgets, strings, numbers, reactive content, expressions and arrays of content. Empty values such as `null`, `undefined` and booleans produce no DOM nodes.

An array composes children in order. For a changing collection whose children should retain their identity, use [reactive .map()](control-flow.md).

`Box` renders a div. `Row` and `Column` use flex layout.

## Modifiers

Modifiers return the widget and can be chained.

```ts
import { Button, reactive } from '@jetset/jetset'

const loading = reactive(false)

const save = new Button('Save')
  .class('primary')
  .style({
    padding: '12px',
    opacity: () => (loading.value ? 0.6 : 1),
  })
  .disabled(loading)
  .data('action', 'save')
```

Use `.class()` for classes, `.style()` for CSS properties, `.attr()` for native attributes and `.on()` for native browser events. Reactive references and functions can bind supported modifier values.

Use camelCase property names in `.style()` (for example, `borderWidth`) and write length units explicitly. TypeScript checks the accepted value types for each property. Custom properties keep their `--name` spelling.

## Custom widgets

Extend `Widget` to encapsulate content. Returning a widget from an overridden `render()` forwards its root element, without creating an additional wrapper.

```ts
import { Text, Widget } from '@jetset/jetset'

class Greeting extends Widget {
  override render() {
    return new Text('Hello Jetset').class('greeting')
  }
}
```

Use `onMount()` and `onUnmount()` for resources belonging to the mounted instance. A remount invokes rendering again. The `.element` getter is undefined until the widget is mounted and becomes undefined after unmounting.

Calls to `watch()` made synchronously while Jetset runs `render()`, `onMount()`, or a handler registered with `.on()` are stopped automatically when the widget unmounts. The returned stop function still lets you stop a watcher earlier. Calls outside those callbacks, including after an `await`, must be stopped explicitly.

A widget instance can only be mounted in one location at a time. Create separate instances when displaying the same data in multiple places.
