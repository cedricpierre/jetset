import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseDel(content)',
    'Mark deleted text in prose.',
    {
      content: text('Deprecated example'),
    },
    ({ content }) => new UI.ProseDel(content),
  ),
}
