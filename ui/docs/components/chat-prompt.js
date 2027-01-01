import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ChatPrompt(value, { placeholder })',
    'Collect a message in a native textarea.',
    {
      value: text(''),
      placeholder: text('Ask a question…'),
    },
    ({ value, ...options }) => new UI.ChatPrompt(value, options),
  ),
}
