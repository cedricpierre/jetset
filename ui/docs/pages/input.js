import { Box } from '../../../dist/index.js'
import { FormField, TextInput, ui } from '../../components/index.js'
import { ComponentDocsPage } from './component-doc.js'

export class InputDocsPage extends ComponentDocsPage {
  constructor() {
    super({
      name: 'Input',
      category: 'Forms',
      description:
        'A native input control with Nuxt UI-style color, variant, size, focus and validation states.',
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
          'Subtle search',
          new TextInput('search', '', {
            type: 'search',
            placeholder: 'Search components...',
            color: 'neutral',
            variant: 'subtle',
            size: 'lg',
          }),
          {
            hint: 'Color, surface and dimensions are independent options.',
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
      ])
        .class(ui.tw.layout.stack)
        .style({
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
          'Applies the shared invalid border and focus ring.',
        ],
        [
          'color',
          'primary | secondary | success | info | warning | error | neutral',
          'Focus-ring color family.',
        ],
        [
          'variant',
          'outline | subtle | none',
          'Field surface and border treatment.',
        ],
        [
          'size',
          'xs | sm | md | lg | xl',
          'Field height, spacing and text size.',
        ],
        [
          'disabled / readOnly / highlight',
          'boolean',
          'Native field states and forced focus highlighting.',
        ],
      ],
    })
  }
}
