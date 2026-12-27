import {
  Application,
  Button,
  Checkbox,
  Column,
  Input,
  Label,
  PageTitle,
  Paragraph,
  reactive,
} from '@jetset/jetset'

const name = reactive('Ada')
const subscribed = reactive(false)

const view = new Column([
  new PageTitle('Two-way bindings'),
  new Paragraph(
    'Edit the fields to update the preview. Load an example to update both fields from code.',
  ),
  new Label('Name').attr('for', 'name'),
  new Input('name',name),
  new Label([new Checkbox(subscribed), ' Subscribe to the newsletter']),
  new Paragraph(
    () => `Name: ${name.value || '(none)'} · Subscribed: ${subscribed.value ? 'yes' : 'no'}`,
  ),
  new Button('Load example values').type('button').on('click', () => {
    name.value = 'Grace'
    subscribed.value = true
  }),
])

new Application(view).mount('#app')
