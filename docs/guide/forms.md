# Forms and bindings

Jetset uses native HTML form controls and browser validation. Bind reactive values directly to supported controls.

Both examples mount into an existing element with `id="app"`.

```ts
import { Application, Button, Checkbox, Form, Input, Label, reactive } from '@jetset/jetset'

const email = reactive('')
const remember = reactive(false)

const form = new Form([
  new Label('Email address').for('email'),
  new Input('email', email).id('email').type('email').autocomplete('email').required(),
  new Checkbox(remember).name('remember').attr('aria-label', 'Remember me'),
  new Button('Submit').type('submit'),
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

Give radios in a group the same `name` and pass the same selection reference to each. Pass select options as `{ value, label, disabled? }` objects. For input suggestions, pair `new Datalist(id, suggestions)` with `new Input(name).list(id)` using the same ID.

A number input still binds a string. Parse it when performing numeric calculations. Leave a file input's value unset and access its selected files through the native element or FormData.

Native form resets do not currently synchronize reactive values. Update the references explicitly when resetting a form.

## Native submission

Use `action()` and `method()` to let the browser handle submission. `method()` accepts `get`, `post`, or `dialog` (which closes an enclosing dialog instead of sending a request). Use `autocomplete('on')` or `autocomplete('off')` to set the form's autocomplete preference, and `noValidate()` to skip native validation.

If your server handles `/search`, this example navigates to `/search?q=...` when the user submits a search:

```ts
import { Application, Button, Form, Input, Label } from '@jetset/jetset'

const form = new Form([
  new Label('Search').for('search-query'),
  new Input('q').id('search-query').type('search').required(),
  new Button('Search').type('submit'),
])
  .action('/search')
  .method('get')

new Application(form).mount('#app')
```

`Button` defaults to `type="button"`, so set `.type('submit')` on the submit button. To trigger the same submission flow from code, call `form.element?.requestSubmit()` after mounting. The browser validates the form unless validation is disabled, then fires the `submit` event if submission can proceed. To submit directly and bypass both validation and the event, call the native `form.element?.submit()`.
