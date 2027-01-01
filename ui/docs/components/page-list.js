import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageList(items)',
    'Render a list of page content.',
    {
      item: text('Fine-grained updates'),
    },
    ({ item }) => new UI.PageList(['Native elements', item, 'Composable widgets']),
  ),
}
