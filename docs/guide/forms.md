# Forms and bindings

Jetset uses native HTML form controls and browser validation. Bind reactive values directly to supported controls.

Both examples mount into an existing element with `id="app"`.

```ts
import { Application, Button, Checkbox, Form, Input, Label, reactive } from '@jetset/jetset'

const email = reactive('')
const remember = reactive(false)

const form = new Form([
  new Label('Email address').attr('for', 'email'),
  new Input('email', email)
    .id('email')
    .attr('type', 'email')
    .attr('autocomplete', 'email')
    .attr('required', true),
  new Checkbox(remember).attr('name', 'remember').attr('aria-label', 'Remember me'),
  new Button('Submit').attr('type', 'submit'),
]).on('submit', (event) => {
  event.preventDefault()
  console.log(email.value, remember.value)
})

new Application(form).mount('#app')
```

Only writable reactive references receive changes from the browser. Static values and computed expressions can set control values without receiving changes back.

| Widget                                             | Bound value                    | Native event |
| -------------------------------------------------- | ------------------------------ | ------------ |
| `Input(name, value)`                               | String                         | `input`      |
| `Textarea(value)`                                  | String                         | `input`      |
| `Checkbox(checked)`                                | Boolean                        | `change`     |
| `Radio(name, value, selected)`                     | Selected string or `undefined` | `change`     |
| `Select(name, options, value)`                     | Selected string                | `change`     |
| `Select(name, options, value, { multiple: true })` | Array of selected strings      | `change`     |

Give radios in a group the same `name` and pass the same selection reference to each. Create native options with `new Box(label, 'option').attr('value', value)` and group them with `new OptionGroup(label, content)`. Option labels, values and disabled attributes accept reactive values. The content can be a static array, a reactive mapping or other widget content. For input suggestions, use `new Datalist(id, options)` with `new Input(name).attr('list', id)` using the same ID.

```ts
import { Box, Datalist, Input, OptionGroup, reactive, Select } from '@jetset/jetset'

const selected = reactive('BE')
const countries = reactive([
  {
    name: 'Belgium',
    code: 'BE',
  },
  {
    name: 'France',
    code: 'FR',
  },
])
const country = new Select(
  'country',
  new OptionGroup(
    'Europe',
    countries.map((c) => new Box(c.name, 'option').attr('value', c.code)),
  ),
  selected,
)

const suggestions = new Datalist('cities', [
  new Box('Liège', 'option'),
  new Box('Maastricht', 'option'),
])
const city = new Input('city').attr('list', 'cities')
```

The bound selection is applied after initial options mount. Dynamic additions, removals, reordering and option-value updates are reconciled at the browser's mutation-observer checkpoint; if a selected value is temporarily absent, Jetset does not overwrite the source. When it reappears the selection is restored. Unbound selects leave selection to the browser. Explicit `.attr('readonly', true)` remains available on input and textarea; passing a derived reference only disables write-back, not user interaction. `Fieldset` and `Legend` group related controls semantically.

A number input still binds a string. Parse it when performing numeric calculations. Leave a file input's value unset and access its selected files through the native element or FormData.

Native form resets do not currently synchronize reactive values. Update the references explicitly when resetting a form.

## Native submission

Use `.attr('action', url)` and `.attr('method', method)` to let the browser handle submission. HTML supports `get`, `post`, or `dialog` (which closes an enclosing dialog instead of sending a request). Use `.attr('autocomplete', 'on')` or `.attr('autocomplete', 'off')` to set the form's autocomplete preference, and `.attr('novalidate', true)` to skip native validation.

If your server handles `/search`, this example navigates to `/search?q=...` when the user submits a search:

```ts
import { Application, Button, Form, Input, Label } from '@jetset/jetset'

const form = new Form([
  new Label('Search').attr('for', 'search-query'),
  new Input('q').id('search-query').attr('type', 'search').attr('required', true),
  new Button('Search').attr('type', 'submit'),
])
  .attr('action', '/search')
  .attr('method', 'get')

new Application(form).mount('#app')
```

`Button` defaults to `type="button"`, so set `.attr('type', 'submit')` on the submit button. To trigger the same submission flow from code, call `form.element?.requestSubmit()` after mounting. The browser validates the form unless validation is disabled, then fires the `submit` event if submission can proceed. To submit directly and bypass both validation and the event, call the native `form.element?.submit()`.
