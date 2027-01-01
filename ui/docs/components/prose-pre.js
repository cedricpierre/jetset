import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProsePre(content)',
    'Display preformatted content with whitespace preserved.',
    {
      content: text('const count = reactive(0)'),
    },
    ({ content }) => new UI.ProsePre(content),
  ),
}
