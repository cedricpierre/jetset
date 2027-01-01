import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define } from '../playground-controls.js'

export default {
  playground: define(
    'ChatPalette(commands, options)',
    'Display chat-related command actions.',
    {},
    () => {
      const selected = reactive('')
      return new Box([
        new UI.ChatPalette(
          [
            {
              label: 'Summarize',
            },
            {
              label: 'Explain',
            },
          ],
          {
            onSelect: (item) => {
              selected.value = item.label
            },
          },
        ),
        new UI.Paragraph(selected),
      ]).class('grid gap-3')
    },
    'Built on CommandPalette; no AI request is sent.',
  ),
}
