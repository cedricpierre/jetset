import * as UI from '../../components/index.js'
import { define, flag, text } from '../playground-controls.js'

export default {
  playground: define(
    'ContextMenu(items)',
    'Show a menu of contextual actions.',
    {
      label: text('Duplicate'),
      disabled: flag(),
    },
    ({ label, disabled }) =>
      new UI.ContextMenu([
        {
          label,
          disabled,
        },
        {
          label: 'Archive',
        },
      ]),
    'The current component opens via a details trigger rather than a right-click handler.',
  ),
}
