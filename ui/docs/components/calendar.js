import * as UI from '../../components/index.js'
import { define, number, text } from '../playground-controls.js'

export default {
  playground: define(
    'Calendar({ month, days, selected, onSelect })',
    'Choose a day from a simple month grid.',
    {
      month: text('January 2027'),
      days: number(31, [28, 29, 30, 31], true),
      selected: number(
        18,
        Array.from(
          {
            length: 31,
          },
          (_, i) => i + 1,
        ),
      ),
    },
    (props) => new UI.Calendar(props),
    'A simple day grid, not a complete date-range picker.',
  ),
}
