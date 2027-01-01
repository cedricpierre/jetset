import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Footer(content)',
    'A semantic footer for secondary information and links.',
    {
      content: text('© Jetset Studio'),
    },
    ({ content }) => new UI.Footer(content),
  ),
}
