import * as UI from '../../components/index.js'
import { define, flag, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'ColorPicker(name, value?, { disabled, size, label })',
    'Choose a color using the native browser picker.',
    {
      value: text('#34d399'),
      disabled: flag(),
      size: keys(UI.ui.tw.colorPicker.sizes, 'md'),
    },
    ({ value, ...options }) => new UI.ColorPicker('accent', value, options),
  ),
}
