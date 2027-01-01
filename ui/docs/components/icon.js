import * as UI from '../../components/index.js'
import { choice, define, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'Icon(name, { label, size })',
    'Display a lightweight built-in glyph or custom text.',
    {
      name: choice('sparkle', [
        'check',
        'close',
        'plus',
        'arrow',
        'search',
        'sparkle',
        'info',
        'warning',
        'loading',
      ]),
      size: keys(UI.ui.tw.icon.sizes, 'lg'),
      label: text('Symbol'),
    },
    ({ name, ...options }) => new UI.Icon(name, options),
  ),
}
