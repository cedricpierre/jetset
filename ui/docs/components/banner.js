import * as UI from '../../components/index.js'
import { colors, define, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'Banner(content, { color, variant, label, icon, action, onClose })',
    'Display an announcement across a section.',
    {
      content: text('A new version is available.'),
      color: colors(),
      variant: keys(UI.ui.tw.alert.colors.primary, 'soft'),
    },
    ({ content, ...options }) =>
      new UI.Banner(content, {
        ...options,
        icon: new UI.Icon('sparkle'),
      }),
  ),
}
