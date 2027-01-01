import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Container(content)',
    'Centers content within the shared page width.',
    {
      content: text('Centered content'),
    },
    ({ content }) => new UI.Container(new UI.Card(content)),
  ),
}
