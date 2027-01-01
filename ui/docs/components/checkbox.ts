import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { colors, define, flag, sizes, text } from '../playground-controls.js'

export default {
  playground: define(
    'Checkbox(checked, { label, color, size, disabled, indeterminate, value, invalid })',
    'Toggle a native checkbox.',
    {
      checked: flag(true),
      label: text('Accept terms'),
      color: colors(),
      size: sizes(),
      disabled: flag(),
      indeterminate: flag(),
      invalid: flag(),
    },
    ({ checked, ...options }) =>
      new Box([new UI.Checkbox(checked, options), options.label], 'label').class(
        'flex items-center gap-3',
      ),
  ),
  api: [
    ['checked', 'boolean | reactive value | getter', 'Native checked state.'],
    ['label', 'string', 'Accessible name when not using a separate label.'],
    ['color / size', 'recipe keys', 'Semantic color and dimensions.'],
    ['disabled / invalid', 'boolean', 'Native disabled and accessible invalid states.'],
    ['indeterminate', 'boolean', 'Native mixed state.'],
    ['value', 'string', 'Native form submission value.'],
  ],
  notes:
    'Bind a writable boolean to receive native change updates. For a visible label, compose with FormField or a native label.',
  theme: 'ui.tw.checkbox',
}
