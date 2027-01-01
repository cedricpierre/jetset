import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseMark(content)',
    'Highlight a relevant passage.',
    {
      content: text('Important passage'),
    },
    ({ content }) => new UI.ProseMark(content),
  ),
}
