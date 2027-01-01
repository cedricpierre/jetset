import * as UI from '../../components/index.js'
import { colors, define, flag, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'Chip(label, { removable, onRemove, color, variant, disabled })',
    'A compact tag with an optional removal action.',
    {
      label: text('TypeScript'),
      removable: flag(true, true),
      color: colors('neutral'),
      variant: keys(UI.ui.tw.badge.colors.primary, 'subtle'),
      disabled: flag(),
    },
    (props) =>
      new UI.Chip(props.label, {
        ...props,
        onRemove: () => {
          props.label.value = 'Removed'
        },
      }),
  ),
}
