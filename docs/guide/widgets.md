# Widgets and composition

A widget describes an interface element with an explicit mount and unmount lifecycle. Create widget instances with TypeScript constructors.

```ts
import { Box, Button, Heading, Text } from '@jetset/jetset'

const card = new Box([
  new Box([
    new Heading('Account'),
    new Box([
      new Text('Profile'),
      new Button('Open'),
    ]).style({
      display: 'flex',
      gap: '8px',
    }),
  ]).style({
    display: 'flex',
    flexDirection: 'column',
  }),
])
```

## Content

A widget accepts other widgets, strings, numbers, reactive content, expressions and arrays of content. Empty values such as `null`, `undefined` and booleans produce no DOM nodes.

An array composes children in order. For a changing collection whose children should retain their identity, use [reactive .map()](control-flow.md).

`Box` is the generic native primitive. It renders a div by default, adds no styling, and accepts a fixed HTML tag as its second constructor argument. Its element type is `HTMLElement`; use specific widgets for specialized native properties and bindings.

```ts
new Box('External website', 'a').attr('href', 'https://example.com')
```

Jetset does not define layout widgets: the browser already supports flexbox, grid and positioned elements. Compose unstyled widgets and choose layout with native CSS via `.style()` or `.class()`. Applications own layout, spacing and visual design.

```ts
import { Box, Text } from '@jetset/jetset'

new Box([
  new Box('A'),
  new Box('B'),
]).style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr)',
})

new Box([
  new Box('Base content'),
  new Text('Overlay').style({
    position: 'absolute',
    top: '0',
    right: '0',
  }),
]).style({
  position: 'relative',
})
```

Native semantic primitives include `Heading` (levels 1–6), `Paragraph`, `Main`, `Section`, `Article`, `Header`, `Footer`, `Aside`, `Navigation`, `List` and the table widgets. Use `new Box(content, tag)` when a dedicated widget adds no value. `Dialog` wraps native show/showModal/close methods and must be mounted before they are called. `Details` optionally binds the open state and `Summary` provides its native disclosure label.

Jetset does not provide branded buttons, cards, themes or other graphical components. Compose your own classes and apply your design system independently.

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
  .attr('disabled', loading)
  .data('action', 'save')
```

Use `.class()` for classes, `.style()` for CSS properties, `.attr()` for native attributes and `.on()` for native browser events. Reactive references and functions can bind supported modifier values.

Use HTML attribute names with `.attr()`. For standard HTML boolean attributes, a JavaScript boolean sets presence (`true`) or removes the attribute (`false`). Other attributes, including ARIA, `draggable`, and `contenteditable`, serialize booleans as strings. `null` and `undefined` remove any attribute. Strings are preserved as supplied: `'false'` is still present on a boolean HTML attribute. `hidden` is enumerated; use `''`, `'until-found'`, or `null` for ordinary hiding, hidden-until-found, or showing. For live form values and checked states, bind the control's constructor argument; HTML attributes such as `checked` describe defaults.

Use camelCase property names in `.style()` (for example, `borderWidth`) and write length units explicitly. TypeScript derives property names from the native DOM library. Values are CSS strings (or zero and numbers for common unitless properties); the browser validates individual CSS keywords and syntax. Custom properties keep their `--name` spelling.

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

Use `onMount()` and `onUnmount()` for resources belonging to the mounted instance. Native widgets retain the same root element across unmount/remount; their literal modifiers are applied directly and not replayed. A remount of a composing widget invokes rendering again, so its forwarded root may change. The `.element` getter is undefined until the widget is mounted and becomes undefined after unmounting. Reactive bindings stop while detached and apply the current value on remount. Duplicate attribute and style declarations replace earlier bindings.

Calls to `watch()` made synchronously while Jetset runs `render()`, `onMount()`, or a handler registered with `.on()` are stopped automatically when the widget unmounts. The returned stop function still lets you stop a watcher earlier. Calls outside those callbacks, including after an `await`, must be stopped explicitly.

A widget instance can only be mounted in one location at a time. Create separate instances when displaying the same data in multiple places.
