import { Box } from '../../../dist/index.js'
import { Button, designTokens } from '../../components/index.js'
import { ComponentDocsPage } from './component-doc.js'

export class ButtonDocsPage extends ComponentDocsPage {
  constructor() {
    super({
      name: 'Button',
      category: 'Elements',
      description:
        'A clear action control with theme-backed variants, sizes and native disabled behavior.',
      preview: new Box([
        new Button('Primary', {
          variant: 'primary',
        }),
        new Button('Secondary', {
          variant: 'secondary',
        }),
        new Button('Outline'),
        new Button('Quiet', {
          variant: 'ghost',
        }),
        new Button('Danger', {
          variant: 'danger',
        }),
        new Button('Disabled', {
          disabled: true,
        }),
      ]).style({
        display: 'flex',
        flexWrap: 'wrap',
        gap: designTokens.space.small,
      }),
      source:
        "import { Button } from './components/index.js'\n\nnew Button('Save changes', {\n  variant: 'primary',\n  onClick: saveChanges,\n})",
      api: [
        [
          'variant',
          'primary | secondary | outline | ghost | danger',
          'Visual intent from the shared theme.',
        ],
        [
          'size',
          'small | medium | large',
          'Control dimensions.',
        ],
        [
          'disabled',
          'boolean',
          'Uses the native disabled state.',
        ],
        [
          'onClick',
          '(event) => void',
          'Click handler.',
        ],
      ],
    })
  }
}
