import * as UI from '../../components/index.js'
import { define, field, text } from '../playground-controls.js'

export default {
  playground: define(
    'InputDate(name, value, options)',
    'Pick a date using native browser controls.',
    {
      value: text('2027-01-01'),
      ...field(),
    },
    ({ value, ...options }) => new UI.InputDate('date', value, options),
  ),
}
