import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageBody(content)',
    'Contain the readable body of a page.',
    {
      content: text('Compose a page with native Jetset widgets.'),
    },
    ({ content }) => new UI.PageBody(new UI.Paragraph(content)),
  ),
}
