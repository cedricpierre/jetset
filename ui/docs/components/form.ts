import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Form(content, onSubmit)',
    'Compose a native form and handle submission.',
    {
      label: text('Send feedback'),
    },
    ({ label }) =>
      new UI.Form(
        [
          new UI.Input('feedback', '', {
            placeholder: 'Your feedback',
          }),
          new UI.Button(label).attr('type', 'submit'),
        ],
        (event) => {
          if (event.currentTarget instanceof HTMLFormElement) event.currentTarget.reset()
        },
      ),
  ),
}
