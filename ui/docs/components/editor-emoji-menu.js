import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define } from '../playground-controls.js'

export default {
  playground: define(
    'EditorEmojiMenu(emoji?, onSelect)',
    'Select an emoji from a small button menu.',
    {
      emoji: choice('✨', ['✨', '❤️', '🚀', '😀'], true),
    },
    ({ emoji }) => {
      const selected = reactive('')
      return new Box([
        new UI.EditorEmojiMenu([emoji, '🙂', '🎉'], (value) => {
          selected.value = value
        }),
        new UI.Paragraph(selected),
      ]).class('grid gap-3')
    },
  ),
}
