import * as UI from '../../components/index.js'
import { choice, define } from '../playground-controls.js'

export default {
  playground: define(
    'ColorModeSelect(value?, onChange)',
    'Choose light, dark or system appearance.',
    {
      value: choice('dark', ['light', 'dark', 'system']),
    },
    ({ value }) => new UI.ColorModeSelect(value),
  ),
}
