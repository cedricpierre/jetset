import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ChatTool(name, content, { status })',
    'Show an application tool invocation and status.',
    {
      name: text('Search documentation'),
      content: text('Found matching components.'),
      status: choice('complete', ['pending', 'complete', 'error']),
    },
    ({ name, content, status }) =>
      new UI.ChatTool(name, content, {
        status,
      }),
  ),
}
