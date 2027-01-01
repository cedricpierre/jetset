import * as UI from '../../components/index.js'
import { colors, define, flag, number, sizes, text } from '../playground-controls.js'

export default {
  playground: define(
    'Slider(name, value, { min, max, step, color, size, disabled, label })',
    'Select a value on a native range input.',
    {
      value: text('42'),
      min: number(0, [0, 10]),
      max: number(100, [50, 100, 200]),
      step: number(1, [1, 5, 10]),
      color: colors(),
      size: sizes(),
      disabled: flag(),
    },
    ({ value, ...options }) => new UI.Slider('volume', value, options),
  ),
  api: [
    ['name', 'string', 'Native field name.'],
    ['value', 'string | reactive value | getter', 'Native input value; read as a string.'],
    ['min / max / step', 'number (0 / 100 / 1)', 'Native range constraints.'],
    ['color / size', 'recipe keys', 'Track/control appearance.'],
    ['disabled', 'boolean', 'Disables interaction.'],
    ['label', 'string', 'Accessible name; defaults to name.'],
  ],
  notes:
    'Native inputs report their value as a string. Convert it explicitly when numerical arithmetic is needed.',
  theme: 'ui.tw.slider',
}
