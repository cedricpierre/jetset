import * as UI from '../../components/index.js'
import { choice, define, field } from '../playground-controls.js'

export default {
  playground: define(
    'SelectMenu(name, options, value, config)',
    'A styled native select for choosing an item.',
    {
      value: choice('design', ['design', 'engineering', 'product']),
      ...field(),
    },
    ({ value, ...options }) =>
      new UI.SelectMenu(
        'team',
        [
          ['Design', 'design'],
          ['Engineering', 'engineering'],
          ['Product', 'product'],
        ],
        value,
        options,
      ),
    'Currently uses the native Select implementation.',
  ),
}
