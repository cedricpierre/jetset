import * as UI from '../../components/index.js'
import { choice, define, field } from '../playground-controls.js'

export default {
  playground: define(
    'Select(name, options, value, { placeholder, multiple, ...fieldOptions })',
    'Choose from predefined options using a native select.',
    {
      value: choice('design', ['design', 'engineering', 'product']),
      ...field(),
    },
    ({ value, ...options }) =>
      new UI.Select(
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
  api: [
    ['name', 'string', 'Native form name.'],
    [
      'options',
      'array',
      'Options can be strings, numbers, booleans, [label, value, disabled?] tuples, or { label, value, disabled } objects. Use an object or tuple to give an option an array value.',
    ],
    [
      'value',
      'literal | reactive value | getter',
      'Single selection preserves the option value, including booleans, numbers and arrays. Arrays match by their items in order. In multiple mode the selection is an array of strings.',
    ],
    ['placeholder', 'string', 'Optional disabled empty option, added at construction.'],
    ['multiple', 'boolean (false)', 'Construction-time selection mode.'],
    ['color / variant / size', 'recipe keys', 'Shared field styling.'],
    ['invalid / disabled / highlight', 'boolean', 'Native disabled and shared visual states.'],
  ],
  notes:
    'Form submission still sends text. The multiple option is a construction-time mode: recreate the control to change it.',
  theme: 'ui.tw.field',
}
