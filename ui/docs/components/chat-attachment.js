import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ChatAttachment(name, { type, onRemove })',
    'Display an attachment and its removal action.',
    {
      name: text('notes.pdf'),
      type: choice('file', ['file', 'image', 'document']),
    },
    ({ name, type }) =>
      new UI.ChatAttachment(name, {
        type,
        onRemove: () => {
          name.value = 'Removed'
        },
      }),
  ),
}
