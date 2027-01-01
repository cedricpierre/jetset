import * as UI from '../../components/index.js'
import { colors, define, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'ColorModeAvatar(name, options)',
    'An avatar exposed as a color-mode adapter.',
    {
      name: text('Ada Lovelace'),
      color: colors(),
      size: keys(UI.ui.tw.avatar.sizes, 'lg'),
    },
    ({ name, ...options }) => new UI.ColorModeAvatar(name, options),
    'This currently inherits Avatar without switching image sources automatically.',
  ),
}
