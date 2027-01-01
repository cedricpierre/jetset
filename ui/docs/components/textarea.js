import * as UI from '../../components/index.js'
import { define, field, flag, number, text } from '../playground-controls.js'

export default {
  playground: define(
    'Textarea(value, { placeholder, rows, readOnly, ...fieldOptions })',
    'A multiline native text input.',
    {
      value: text(''),
      placeholder: text('Write a message…'),
      rows: number(4, [2, 4, 6, 8]),
      readOnly: flag(),
      ...field(),
    },
    ({ value, ...options }) => new UI.Textarea(value, options),
  ),
  api: [
    ['value', 'string | reactive value | getter', 'Initial or bound text.'],
    ['placeholder', 'string', 'Native placeholder.'],
    ['rows', 'number (4)', 'Initial visible rows.'],
    ['readOnly / disabled', 'boolean', 'Native field states.'],
    ['color / variant / size', 'recipe keys', 'Shared field recipe.'],
    ['invalid / highlight', 'boolean', 'Invalid and forced focus appearance.'],
  ],
  notes:
    'Use a real label in addition to the placeholder. Native vertical resizing is supported; automatic growth is not provided.',
  theme: 'ui.tw.field',
}
