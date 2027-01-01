import * as UI from '../../components/index.js'
import { choice, colors, define, flag, sizes } from '../playground-controls.js'

export default {
  playground: define(
    'Listbox(name, options, value, { size, disabled, multiple, invalid, color })',
    'A native list of visible selectable options.',
    {
      value: choice('design', ['design', 'engineering', 'product']),
      color: colors(),
      size: sizes(),
      disabled: flag(),
      invalid: flag(),
    },
    ({ value, ...options }) =>
      new UI.Listbox(
        'team',
        [
          ['Design', 'design'],
          ['Engineering', 'engineering'],
          ['Product', 'product'],
        ],
        value,
        options,
      ),
  ),
}
