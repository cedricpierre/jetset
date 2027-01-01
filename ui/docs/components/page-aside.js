import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageAside(content)',
    'Display supplementary page content.',
    {
      content: text('On this page'),
    },
    ({ content }) =>
      new UI.PageAside([new UI.Heading(content, 3), new UI.Paragraph('Supporting information')]),
  ),
}
