import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, colors, define, flag, sizes } from '../playground-controls.js'

export default {
  playground: define(
    'Radio(name, value, selected, { color, size, disabled, label })',
    'A single native radio option.',
    {
      selected: choice('monthly', ['monthly', 'yearly']),
      color: colors(),
      size: sizes(),
      disabled: flag(),
    },
    ({ selected, ...options }) =>
      new Box(
        [
          new UI.Radio('billing', 'monthly', selected, {
            ...options,
            label: 'Monthly',
          }),
          'Monthly',
        ],
        'label',
      ).class('flex items-center gap-3'),
  ),
}
