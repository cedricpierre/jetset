# Widgets and composition

A widget describes an interface element with an explicit mount and unmount lifecycle. Create widget instances with TypeScript constructors.

```ts
import { Box, Button, Heading, Text } from '@jetset/jetset'

const card = new Box([
  new Box([
    new Heading('Account'),
    new Box([new Text('Profile'), new Button('Open')]).style({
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

new Box([new Box('A'), new Box('B')]).style({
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

Modifiers return the widget and can be chained. Use `.class()` for CSS classes and `.on()` for native browser events.

```ts
import { Button, reactive } from '@jetset/jetset'

const loading = reactive(false)
const action = reactive<string | undefined>('save')
const status = reactive(() => (loading.value ? 'Saving…' : 'Save'))

const save = new Button('Save')
  .class('primary')
  .style({
    padding: '12px',
    opacity: () => (loading.value ? 0.6 : 1),
  })
  .attr('disabled', loading)
  .attr('aria-label', status)
  .data('action', action)

// After mounting save:
loading.value = true // Disables and dims the button, and updates its accessible name.
action.value = undefined // Removes data-action.
```

### Static and reactive values

For `.attr()` and `.data()`, the value can take any of these forms. In `.style()`, choose a form for each property independently:

- **A plain value** such as `'12px'` or `loading.value`. Reading `.value` before passing it takes a snapshot: `.attr('disabled', loading.value)` does not follow later changes.
- **A reactive reference** such as `loading` or the read-only derived reference `status`. Pass the reference itself when its value already has the type you need.
- **A synchronous getter** such as `() => (loading.value ? 0.6 : 1)`. Jetset tracks the reactive values read during each evaluation, so a getter can depend on different values as its branches change. A getter that reads only plain variables does not track their changes. Use an inline getter for a local transformation or `reactive(getter)` for a [shared, cached derived value](reactivity.md#derived-values).

These bindings run from state to DOM. Editing the attribute, dataset, or style on the DOM does not update the source, even if the reference is writable. Jetset applies the current value on mount, tracks updates while mounted, and stops tracking on unmount. On remount it reads the latest value.

### `.data(name, value)`

Use `.data()` to expose application metadata or state as a `data-*` attribute, for example as a CSS selector. Pass the camelCase `dataset` key without the `data-` prefix: `.data('action', 'save')` sets `data-action="save"`, and `.data('itemId', 42)` sets `data-item-id="42"`, readable as `element.dataset.itemId`.

The name is a `string`. The value (or the value produced by a reference or getter) must be a `string`, `number`, `boolean`, `null`, or `undefined`. Values are stored as strings, including `false` as `'false'` and `null` as `'null'`. Only `undefined` removes the attribute. To let a reference switch between a string and no attribute, declare both types: `reactive<string | undefined>('save')`.

### `.attr(name, value)`

Use `.attr()` to set native HTML attributes such as `href`, `disabled`, or `aria-label`. The name is a `string`; use its spelling in HTML markup, such as `readonly` or `aria-expanded`. The value (including the result of a reference or getter) must be a `string`, `number`, `boolean`, `null`, or `undefined`. Both `null` and `undefined` remove the attribute.

- For standard HTML boolean attributes, `true` adds the attribute and `false` removes it. A string such as `'false'` still leaves the attribute present.
- Other attributes, including ARIA attributes, `draggable`, and `contenteditable`, serialize booleans as strings. For `hidden`, use `''` to hide the element, `'until-found'` to hide it until the browser finds it, or `null` to show it.

For live form values and checked states, use the [control's constructor binding](forms.md). HTML attributes such as `checked` describe defaults.

### `.style(declarations)`

Use `.style()` to set inline CSS. Pass a declaration object or an array of declaration objects (arrays can be nested). Bind individual properties inside those objects; `.style()` does not accept a reactive reference or getter for the whole object.

- Use camelCase names for native CSS properties (`borderWidth`) and the `--name` spelling for custom properties. TypeScript checks native property names against the DOM library; the browser validates CSS syntax and keywords.
- Native properties accept CSS strings and numeric `0`. Common unitless properties such as `opacity` or `lineHeight` also accept other numbers. Custom properties accept strings or numbers. Write length units explicitly: `gap: '8px'` works, but `gap: 8` and `gap: () => 8` are type errors.
- `null` and `undefined` clear an inline declaration and let the CSS cascade determine its value. For example, `reactive<string | null>('8px')` can drive `gap` and later clear it with `.value = null`.

Whether you use an array or chain `.style()` calls, the last declaration for a repeated property replaces the earlier binding. Updates to the earlier source no longer affect that property, and clearing the new declaration does not restore the old one.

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
