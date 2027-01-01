import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageGrid(content)',
    'Lay out page items in a responsive grid.',
    {
      title: text('Design'),
    },
    ({ title }) => new UI.PageGrid([new UI.Card(title), new UI.Card('Build'), new UI.Card('Ship')]),
  ),
}
