import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ChatMessage(content, { role, name })',
    'Render a message with an author and role.',
    {
      content: text('How can I help you today?'),
      role: choice('assistant', ['assistant', 'user']),
      name: text('Jetset assistant'),
    },
    ({ content, ...options }) => new UI.ChatMessage(content, options),
  ),
}
