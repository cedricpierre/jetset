import { Box } from '../../../dist/index.js'
import { FormField, TextInput, ui } from '../../components/index.js'
import { ComponentDocsPage } from './component-doc.js'

export class InputDocsPage extends ComponentDocsPage {
  constructor() {
    super({
      name: 'Input',
      category: 'Forms',
      description: 'A native input control with shared focus, validation and typography tokens.',
      preview: new Box([
        new FormField(
          'Email address',
          new TextInput('email', '', {
            type: 'email',
            placeholder: 'you@example.com',
          }),
          {
            hint: 'Use the address associated with your account.',
          },
        ),
        new FormField(
          'Invalid email',
          new TextInput('invalid-email', 'not-an-email', {
            type: 'email',
            invalid: true,
          }),
          {
            error: 'Enter a valid email address.',
          },
        ),
      ]).style({
        ...ui.layout.stack,
        maxWidth: '32rem',
      }),
      source:
        "import { FormField, TextInput } from './components/index.js'\n\nnew FormField(\n  'Email address',\n  new TextInput('email', '', {\n    type: 'email',\n    placeholder: 'you@example.com',\n  }),\n  { hint: 'Use your account email.' },\n)",
      api: [
        [
          'name',
          'string',
          'Native form field name.',
        ],
        [
          'value',
          'string | Reactive<string>',
          'Initial or reactive value.',
        ],
        [
          'type',
          'string',
          'Native input type, such as text or email.',
        ],
        [
          'invalid',
          'boolean',
          'Applies the shared invalid token.',
        ],
      ],
    })
  }
}
