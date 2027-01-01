import * as UI from '../../components/index.js'
import { define, flag } from '../playground-controls.js'

export default {
  playground: define(
    'ColorModeSwitch(isDark, onToggle)',
    'Toggle a caller-owned dark-mode setting.',
    {
      isDark: flag(true),
    },
    ({ isDark }) => new UI.ColorModeSwitch(isDark),
  ),
}
