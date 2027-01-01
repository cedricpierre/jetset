import * as UI from '../../components/index.js'
import { choice, define, flag, text } from '../playground-controls.js'

export default {
  playground: define(
    'DropdownMenu(label, items?, { placement, onSelect })',
    'Reveal a list of actions from a trigger.',
    {
      label: text('Actions'),
      placement: choice('bottom-start', ['bottom-start', 'bottom-end', 'top-start', 'top-end']),
      disabled: flag(),
    },
    ({ label, placement, disabled }) =>
      new UI.DropdownMenu(
        label,
        [
          {
            label: 'Edit',
          },
          {
            label: 'Duplicate',
            disabled,
          },
        ],
        {
          placement,
        },
      ),
  ),
}
