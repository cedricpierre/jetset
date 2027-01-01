import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define, text } from './controls.js'

export const editor = {
  Editor: define(
    'Editor(value, { placeholder })',
    'A plain-text editor surface with native textarea behavior.',
    {
      value: text('## New document'),
      placeholder: text('Write something…'),
    },
    ({ value, ...options }) => new UI.Editor(value, options),
    'This is not a rich-text or Markdown parsing engine.',
  ),
  EditorDragHandle: define(
    'EditorDragHandle()',
    'A draggable handle for an editor block.',
    {},
    () => new UI.EditorDragHandle(),
    'The caller must implement block reordering.',
  ),
  EditorEmojiMenu: define(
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
  EditorMentionMenu: define(
    'EditorMentionMenu(users, options)',
    'Display mention suggestions for users.',
    {
      name: text('Ada Lovelace'),
    },
    ({ name }) =>
      new UI.EditorMentionMenu([
        {
          label: name,
        },
        {
          label: 'Grace Hopper',
        },
      ]),
  ),
  EditorSuggestionMenu: define(
    'EditorSuggestionMenu(items, options)',
    'Show suggested editing actions.',
    {
      label: text('Insert heading'),
    },
    ({ label }) =>
      new UI.EditorSuggestionMenu([
        {
          label,
        },
        {
          label: 'Insert list',
        },
      ]),
  ),
  EditorToolbar: define(
    'EditorToolbar(toggles)',
    'Group editing controls into a toolbar.',
    {
      label: text('Bold'),
    },
    ({ label }) =>
      new UI.EditorToolbar([new UI.Toggle(label), new UI.Toggle('Italic'), new UI.Toggle('Code')]),
    'Toggle state is visual; connect it to your own editing logic.',
  ),
}
