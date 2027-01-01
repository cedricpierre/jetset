import * as UI from '../../components/index.js'
import { colors, define, flag, keys, sizes, text } from '../playground-controls.js'

export default {
  playground: define(
    'Toggle(label, { pressed, onChange, color, variant, size, disabled })',
    'A button with a persistent pressed state.',
    {
      label: text('Favourite'),
      pressed: flag(true),
      color: colors(),
      variant: keys(UI.ui.tw.button.colors.primary, 'soft'),
      size: sizes(),
      disabled: flag(),
    },
    ({ label, ...options }) => new UI.Toggle(label, options),
  ),
  api: [
    ['label', 'Content', 'Button content.'],
    [
      'pressed',
      'boolean | reactive value | getter',
      'Initial or controlled pressed state; defaults to false.',
    ],
    ['onChange', '(pressed) => void', 'Reports the requested next state.'],
    ['color / variant / size', 'recipe keys', 'Button appearance.'],
    ['disabled', 'boolean', 'Blocks user interaction.'],
  ],
  notes:
    'A literal initial state is owned by the toggle. A writable reference is updated on click; a read-only source needs caller-managed updates through onChange.',
  theme: 'ui.tw.toggle + ui.tw.button',
}
