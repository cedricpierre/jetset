import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ChatMessages(messages)',
    'A scrollable conversation with live message semantics.',
    {
      response: text('The components are ready.'),
    },
    ({ response }) =>
      new UI.ChatMessages([
        new UI.ChatMessage('Can we build an interface?', {
          role: 'user',
          name: 'You',
        }),
        new UI.ChatMessage(response, {
          name: 'Assistant',
        }),
      ]),
  ),
}
