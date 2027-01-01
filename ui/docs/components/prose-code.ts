import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseCode(content)',
    'Render inline code as semantic code text.',
    {
      content: text('reactive(value)'),
    },
    ({ content }) => new UI.ProseCode(content),
  ),
}
