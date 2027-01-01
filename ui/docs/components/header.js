import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Header(content)',
    'A semantic header for identity and primary navigation.',
    {
      content: text('Jetset Studio'),
    },
    ({ content }) =>
      new UI.Header([new UI.Heading(content, 3), new UI.Badge('Workspace')]).class('px-4'),
  ),
}
