import { Box } from '../../../dist/index.js'
import { Button, designTokens } from '../../components/index.js'
import { ComponentDocsPage } from './component-doc.js'

export class ButtonDocsPage extends ComponentDocsPage {
  constructor() {
    super({
      name: 'Button',
      category: 'Elements',
      description:
        'An action control with Nuxt UI-style color, variant, size, loading and disabled states, built as a native Jetset button.',
      preview: new Box([
        new Button('Primary', {
          color: 'primary',
          variant: 'solid',
        }),
        new Button('Outline', {
          color: 'neutral',
          variant: 'outline',
        }),
        new Button('Soft success', {
          color: 'success',
          variant: 'soft',
        }),
        new Button('Ghost', {
          color: 'neutral',
          variant: 'ghost',
        }),
        new Button('Launch', {
          icon: 'sparkle',
          trailingIcon: 'arrow',
        }),
        new Button('Loading', {
          loading: true,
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
        "import { Button } from './components/index.js'\n\nnew Button('Save changes', {\n  color: 'primary',\n  variant: 'solid',\n  size: 'md',\n  onClick: saveChanges,\n})",
      api: [
        [
          'color',
          'primary | secondary | success | info | warning | error | neutral',
          'Semantic color family.',
        ],
        [
          'variant',
          'solid | outline | soft | subtle | ghost | link',
          'Visual treatment for the selected color.',
        ],
        [
          'size',
          'xs | sm | md | lg | xl',
          'Control dimensions and spacing.',
        ],
        [
          'icon / leadingIcon / trailingIcon',
          'string | Widget',
          'Optional leading, trailing or icon-only content.',
        ],
        [
          'loading',
          'boolean',
          'Shows a loading marker and disables the button.',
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
