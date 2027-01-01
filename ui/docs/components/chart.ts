import * as UI from '../../components/index.js'
import { define, number, text } from '../playground-controls.js'

export default {
  playground: define(
    'Chart(values?, { label })',
    'Show a reactive comparison as vertical bars with readable numeric values.',
    {
      value: number(68, [25, 50, 68, 80, 100]),
      label: text('Weekly activity'),
    },
    ({ value, label }) =>
      new UI.Chart(
        [
          {
            label: 'Mon',
            value: 30,
          },
          {
            label: 'Tue',
            value: 85,
          },
          {
            label: 'Wed',
            value,
          },
          {
            label: 'Thu',
            value: 50,
          },
        ],
        {
          label,
        },
      ),
  ),
}
