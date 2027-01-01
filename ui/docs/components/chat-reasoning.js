import * as UI from '../../components/index.js'
import { define, flag, text } from '../playground-controls.js'

export default {
  playground: define(
    'ChatReasoning(content, { title, open })',
    'Display an expandable reasoning or details section supplied by the application.',
    {
      title: text('Details'),
      content: text('Checked the component inventory.'),
      open: flag(true),
    },
    ({ content, ...options }) => new UI.ChatReasoning(content, options),
  ),
}
