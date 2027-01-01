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
    ['checked', 'boolean | reactive value | getter', 'Initial or reactive checked state.'],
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
    'Pass a writable reactive boolean to observe and update checked state. A getter or readonly reference is controlled by the caller; onChange reports the requested value. A literal uses native checkbox state.',
  theme: 'ui.tw.switch',
}
