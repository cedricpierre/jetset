import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { FormField, TextInput } from '../../components/index.js'
import { choice, define, field, flag, text } from '../playground-controls.js'

const imports =
  "import { Box, reactive } from '@jetset/jetset'\nimport { FormField, TextInput } from './components/index.js'"

export default {
  playground: define(
    'Input(name, value, { type, placeholder, readOnly, ...fieldOptions })',
    'A native input with shared field recipes.',
    {
      value: text(''),
      type: choice('text', ['text', 'email', 'password', 'search', 'tel', 'url']),
      placeholder: text('Enter something…'),
      readOnly: flag(),
      ...field(),
    },
    ({ value, ...options }) => new UI.Input('demo', value, options),
  ),
  examples: [
    {
      title: 'Appearance',
      imports,
      create: () =>
        new Box([
          new FormField(
            'Search',
            new TextInput('search', '', {
              type: 'search',
              placeholder: 'Search projects',
              color: 'neutral',
              variant: 'subtle',
              size: 'lg',
            }),
          ),
          new FormField(
            'Read only',
            new TextInput('reference', 'JET-102', {
              readOnly: true,
            }),
          ),
        ]).class('grid gap-3'),
    },
    {
      title: 'Validation and disabled state',
      imports,
      create: () =>
        new Box([
          new FormField(
            'Email',
            new TextInput('invalid-email', 'invalid', {
              type: 'email',
              invalid: true,
            }),
            {
              error: 'Enter a valid email address.',
            },
          ),
          new FormField(
            'Unavailable',
            new TextInput('disabled', '', {
              disabled: true,
            }),
          ),
        ]).class('grid gap-3'),
    },
  ],
  api: [
    ['placeholder', 'string', 'Native placeholder text.'],
    ['name', 'string', 'Native form field name.'],
    ['value', 'string | reactive value | getter', 'Initial or reactive value.'],
    ['type', 'string', 'Native input type, such as text or email.'],
    ['invalid', 'boolean', 'Applies the shared invalid border and focus ring.'],
    [
      'color',
      'primary | secondary | success | info | warning | error | neutral',
      'Focus-ring color family.',
    ],
    ['variant', 'outline | subtle | none', 'Field surface and border treatment.'],
    ['size', 'xs | sm | md | lg | xl', 'Field height, spacing and text size.'],
    [
      'disabled / readOnly / highlight',
      'boolean',
      'Native field states and forced focus highlighting.',
    ],
  ],
  notes:
    'A literal value initializes the input; a writable reference receives native input events. A getter is a read-only source. Use a visible label and native HTML constraints via attr(); placeholder text is not a label.',
  theme: 'ui.tw.field',
}
