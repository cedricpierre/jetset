import * as UI from '../../components/index.js'
import { define, field, number, text } from '../playground-controls.js'

export default {
  playground: define(
    'InputNumber(name, value, { min, max, step, ...fieldOptions })',
    'Enter a number with native increment controls.',
    {
      value: text('12'),
      min: number(0, [0, 5]),
      max: number(100, [20, 100, 1000]),
      step: number(1, [1, 2, 5]),
      ...field(),
    },
    ({ value, ...options }) => new UI.InputNumber('quantity', value, options),
  ),
}
