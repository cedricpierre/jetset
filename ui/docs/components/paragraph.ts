import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Paragraph(content)',
    'A readable text paragraph.',
    {
      content: text('A simple, native component system.'),
    },
    ({ content }) => new UI.Paragraph(content),
  ),
}
