import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseSmall(content)',
    'Render fine print or supplementary text.',
    {
      content: text('Additional terms may apply.'),
    },
    ({ content }) => new UI.ProseSmall(content),
  ),
}
