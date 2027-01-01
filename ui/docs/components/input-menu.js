import * as UI from '../../components/index.js'
import { choice, define, field } from '../playground-controls.js'

export default {
  playground: define(
    'InputMenu(name, options, value, config)',
    'A native select-style input menu.',
    {
      value: choice('design', ['design', 'engineering', 'product']),
      ...field(),
    },
    ({ value, ...config }) =>
      new UI.InputMenu(
        'team',
        [
          ['Design', 'design'],
          ['Engineering', 'engineering'],
          ['Product', 'product'],
        ],
        value,
        config,
      ),
    'This component currently uses the native Select implementation, not a searchable combobox.',
  ),
}
