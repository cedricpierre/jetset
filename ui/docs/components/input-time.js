import * as UI from '../../components/index.js'
import { define, field, number, text } from '../playground-controls.js'

export default {
  playground: define(
    'InputTime(name, value, { step, ...fieldOptions })',
    'Pick a time using a native time input.',
    {
      value: text('09:30'),
      step: number(60, [1, 60, 900]),
      ...field(),
    },
    ({ value, ...options }) => new UI.InputTime('time', value, options),
  ),
}
