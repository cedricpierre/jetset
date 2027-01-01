import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseBlockquote(content)',
    'Set quoted text apart from surrounding prose.',
    {
      content: text('Simplicity is the soul of efficiency.'),
    },
    ({ content }) => new UI.ProseBlockquote(content),
  ),
}
