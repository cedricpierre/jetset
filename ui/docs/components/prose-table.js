import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseTable(columns, rows)',
    'Present a table inside prose content.',
    {
      value: text('Fine-grained'),
    },
    ({ value }) =>
      new UI.ProseTable(
        ['Feature', 'Jetset'],
        [
          ['Reactivity', value],
          ['Rendering', 'Native DOM'],
        ],
      ),
  ),
}
