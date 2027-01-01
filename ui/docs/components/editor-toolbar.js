import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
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
