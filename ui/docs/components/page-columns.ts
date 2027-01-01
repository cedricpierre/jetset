import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageColumns(columns)',
    'Arrange content in responsive columns.',
    {
      first: text('First column'),
      second: text('Second column'),
    },
    ({ first, second }) => new UI.PageColumns([new UI.Card(first), new UI.Card(second)]),
  ),
}
