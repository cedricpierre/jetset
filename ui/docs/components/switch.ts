import * as UI from '../../components/index.js'
import { colors, define, flag, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'Switch(checked?, onChange?, { label, description, size, color, disabled })',
    'Toggle a boolean setting with a switch.',
    {
      checked: flag(true),
      label: text('Notifications'),
      description: text('Receive updates by email.'),
      size: keys(UI.ui.tw.switch.sizes, 'md'),
      color: colors(),
      disabled: flag(),
    },
    ({ checked, ...options }) => new UI.Switch(checked, undefined, options),
  ),
  api: [
    ['checked', 'boolean | Reactive<boolean>', 'Initial or reactive checked state.'],
    ['onChange', '(checked: boolean) => void', 'Called when the user changes the value.'],
    ['label', 'string', 'Accessible visible control label.'],
    ['description', 'string', 'Optional supporting text.'],
    ['size', 'sm | md | lg', 'Switch dimensions.'],
    [
      'color',
      'primary | secondary | success | info | warning | error | neutral',
      'Color while enabled.',
    ],
    ['disabled', 'boolean', 'Disables user interaction.'],
  ],
  notes:
    'Pass a writable boolean when the application needs to observe the current checked state. Use an accessible visible label.',
  theme: 'ui.tw.switch',
}
