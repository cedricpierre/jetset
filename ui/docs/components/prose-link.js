import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseLink(content, href)',
    'A link styled for inline prose.',
    {
      content: text('Component documentation'),
    },
    ({ content }) => new UI.ProseLink(content, '#/docs/components'),
  ),
}
