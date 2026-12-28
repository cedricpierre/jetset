# Forms and bindings

Jetset uses native HTML form controls and browser validation. Bind reactive values directly to supported controls.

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

Input values synchronize on the native input event. Checkbox values synchronize on change. Radios with a shared name can bind one selection. Static values and computed expressions can drive controls, but only writable reactive references receive changes from the browser.

A number input still binds a string. Parse it when performing numeric calculations. Leave a file input's value unset and access its selected files through the native element or FormData.

Native form resets do not currently synchronize reactive values. Update the references explicitly when resetting a form.

## Native submission

Use `action()` and `method()` to let the browser send the form to a server endpoint. This example navigates to `/search?q=...` when the user submits a search:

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

Once the form is mounted, `form.submit()` sends it directly, bypassing browser validation and the `submit` event. Use a submit button or `form.element?.requestSubmit()` when you want normal validation and the `submit` event.

See the [bindings example](https://github.com/cedricpierre/jetset/tree/main/examples/bindings) for a runnable demonstration.
