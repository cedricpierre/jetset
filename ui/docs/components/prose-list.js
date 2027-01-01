import * as UI from '../../components/index.js'
import { define, flag, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseList(items, { ordered })',
    'Render an ordered or unordered list.',
    {
      ordered: flag(false, true),
      item: text('Fine-grained reactivity'),
    },
    ({ ordered, item }) =>
      new UI.ProseList(['Native DOM', item, 'Composable widgets'], {
        ordered,
      }),
  ),
}
