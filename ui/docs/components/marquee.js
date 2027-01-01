import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Marquee(items)',
    'A continuous row of repeated content.',
    {
      item: text('Jetset'),
    },
    ({ item }) => new UI.Marquee([item, 'Native DOM', 'Fine-grained', 'Composable']),
  ),
}
