import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseStrong(content)',
    'Mark text with strong importance.',
    {
      content: text('Important information'),
    },
    ({ content }) => new UI.ProseStrong(content),
  ),
}
