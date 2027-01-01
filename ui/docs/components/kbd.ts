import * as UI from '../../components/index.js'
import { choice, define } from '../playground-controls.js'

export default {
  playground: define(
    'Kbd(key)',
    'Render a keyboard key or shortcut.',
    {
      key: choice('⌘ K', ['⌘ K', 'Ctrl K', 'Enter', 'Esc', 'Tab']),
    },
    ({ key }) => new UI.Kbd(key),
  ),
}
