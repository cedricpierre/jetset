import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define, flag } from '../playground-controls.js'

export default {
  playground: define(
    'ChatPromptSubmit(onSubmit, { disabled })',
    'Trigger message submission.',
    {
      disabled: flag(),
    },
    (props) => {
      const sent = reactive(false)
      return new Box([
        new UI.ChatPromptSubmit(() => {
          sent.value = true
        }, props),
        new UI.Paragraph(() => (sent.value ? 'Submitted' : '')),
      ]).class('grid gap-3')
    },
  ),
}
