import * as UI from '../../components/index.js'
import { define, flag, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'Alert(title, description?, { color, variant, icon, action, onClose, closeLabel })',
    'Communicate important status or feedback.',
    {
      title: text('Deployment complete'),
      description: text('Your changes are now live.'),
      color: keys(UI.ui.tw.alert.colors, 'success'),
      variant: keys(UI.ui.tw.alert.colors.primary, 'soft'),
      icon: flag(true),
    },
    ({ title, description, ...options }) => new UI.Alert(title, description, options),
  ),
  api: [
    ['title', 'string', 'Short status heading.'],
    ['description', 'string', 'Supporting message.'],
    ['color', 'info | success | warning | error | primary', 'Semantic tone.'],
    ['variant', 'soft | subtle | outline | solid', 'Surface and border treatment.'],
    ['icon', 'string | boolean', 'Named icon, default icon or false to hide it.'],
    ['action', 'Content', 'Optional action content.'],
    ['onClose / closeLabel', '(event) => void / string', 'Close action and its accessible label.'],
  ],
  notes:
    'Use alert tones for status and feedback, not color alone. onClose receives the close event; the caller decides how to remove the alert.',
  theme: 'ui.tw.alert',
}
