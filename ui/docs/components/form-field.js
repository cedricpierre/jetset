import * as UI from '../../components/index.js'
import { define, flag, text } from '../playground-controls.js'

export default {
  playground: define(
    'FormField(label, control, { hint, error, required, description, labelHidden, id })',
    'Associate a form control with its label, help and error.',
    {
      label: text('Email address'),
      hint: text('We will never share your address.'),
      error: text(''),
      required: flag(true),
      labelHidden: flag(),
    },
    ({ label, ...options }) =>
      new UI.FormField(
        label,
        new UI.Input('email', '', {
          type: 'email',
          placeholder: 'you@example.com',
        }),
        options,
      ),
  ),
  api: [
    ['label', 'string', 'Visible label text.'],
    ['control', 'Widget', 'Native field receiving label and description associations.'],
    ['hint / description', 'string', 'Supporting text; hint takes precedence.'],
    ['error', 'string | reactive value | getter', 'Error message takes precedence over help.'],
    ['required', 'boolean', 'Required indicator and ARIA state.'],
    [
      'labelHidden',
      'boolean',
      'Visually hide the label while retaining it for assistive technology.',
    ],
    ['id', 'string', 'Optional explicit control ID; otherwise generated.'],
  ],
  notes:
    'FormField associates the control and message through IDs. It does not validate values or set the native required constraint: set required on the control where appropriate.',
  theme: 'ui.tw.fieldGroup',
}
