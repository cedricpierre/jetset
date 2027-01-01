import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseParagraph(content)',
    'Render a paragraph with shared prose styling.',
    {
      content: text('Readable typography supports a clear hierarchy.'),
    },
    ({ content }) => new UI.ProseParagraph(content),
  ),
}
