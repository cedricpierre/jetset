import { Box } from '../../../dist/index.js'
import { Switch, ui } from '../../components/index.js'
import { componentPage } from './component-doc.js'

export const SwitchDocsPage = componentPage({
  name: 'Switch',
  category: 'Forms',
  description: 'A labeled on/off control with semantic color and size options.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box } from '@jetset/jetset'\nimport { Switch, ui } from './components/index.js'",
      create: () =>
        new Box([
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
    },
  ],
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
  notes:
    'Pass a writable boolean when the application needs to observe the current checked state. Use an accessible visible label.',
  theme: 'ui.tw.switch',
})
