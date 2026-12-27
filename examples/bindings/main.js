import {
  Application,
  Button,
  Checkbox,
  Column,
  Box,
  Input,
  Label,
  Title,
  Paragraph,
  reactive,
} from '@jetset/jetset'

const name = reactive('Ada')
const subscribed = reactive(false)

const view = new Column([
  new Title('Two-way bindings'),
  new Paragraph(
    'Edit the fields to update the preview. Load an example to update both fields from code.',
  ),
  new Label('Name').for('name'),
  new Input('name', name).id('name'),
  new Box([
    new Checkbox(subscribed).id('subscribed'),
    new Label('Subscribe to the newsletter').for('subscribed'),
    new Paragraph(
      () => `Name: ${name.value || '(none)'} · Subscribed: ${subscribed.value ? 'yes' : 'no'}`,
    ),
  ]).when(() => name.value === 'ced'),

  new Button('Load example values').type('button').on('click', () => {
    name.value = 'Grace'
    subscribed.value = true
  }),
])

new Application(view).mount('#app')
