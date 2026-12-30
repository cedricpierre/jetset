import { Box } from '../../../dist/index.js'
import { Switch, ui } from '../../components/index.js'
import { ComponentDocsPage } from './component-doc.js'

export class SwitchDocsPage extends ComponentDocsPage {
  constructor() {
    super({
      name: 'Switch',
      category: 'Forms',
      description: 'A labeled on/off control with semantic color and size options.',
      preview: new Box([
        new Switch(true, undefined, {
          label: 'Email notifications',
          description: 'Receive product updates by email.',
        }),
        new Switch(false, undefined, {
          label: 'Weekly digest',
          description: 'Currently turned off.',
          color: 'success',
          size: 'sm',
        }),
        new Switch(false, undefined, {
          label: 'Unavailable option',
          disabled: true,
        }),
      ])
        .class(ui.tw.layout.stack)
        .style({
          maxWidth: '28rem',
        }),
      source:
        "import { Switch } from './components/index.js'\n\nnew Switch(true, (checked) => {\n  console.log('enabled:', checked)\n}, {\n  label: 'Email notifications',\n  description: 'Receive product updates.',\n  color: 'primary',\n  size: 'md',\n})",
      api: [
        [
          'checked',
          'boolean | Reactive<boolean>',
          'Initial or reactive checked state.',
        ],
        [
          'onChange',
          '(checked: boolean) => void',
          'Called when the user changes the value.',
        ],
        [
          'label',
          'string',
          'Accessible visible control label.',
        ],
        [
          'description',
          'string',
          'Optional supporting text.',
        ],
        [
          'size',
          'sm | md | lg',
          'Switch dimensions.',
        ],
        [
          'color',
          'primary | secondary | success | info | warning | error | neutral',
          'Color while enabled.',
        ],
        [
          'disabled',
          'boolean',
          'Disables user interaction.',
        ],
      ],
    })
  }
}
