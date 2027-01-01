import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Editor(value, { placeholder })',
    'A plain-text editor surface with native textarea behavior.',
    {
      value: text('## New document'),
      placeholder: text('Write something…'),
    },
    ({ value, ...options }) => new UI.Editor(value, options),
    'This is not a rich-text or Markdown parsing engine.',
  ),
}
