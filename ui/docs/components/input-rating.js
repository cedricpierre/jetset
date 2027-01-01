import * as UI from '../../components/index.js'
import { define, flag, keys, number } from '../playground-controls.js'

export default {
  playground: define(
    'InputRating(value?, { max, onChange, label, disabled, readOnly, size })',
    'Choose a rating with star buttons.',
    {
      value: number(3, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
      max: number(5, [3, 5, 10], true),
      size: keys(UI.ui.tw.rating.sizes, 'md'),
      disabled: flag(),
      readOnly: flag(),
    },
    ({ value, ...options }) => new UI.InputRating(value, options),
  ),
}
