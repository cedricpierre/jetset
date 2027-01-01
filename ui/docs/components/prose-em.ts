import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseEm(content)',
    'Emphasize text.',
    {
      content: text('Emphasized content'),
    },
    ({ content }) => new UI.ProseEm(content),
  ),
}
