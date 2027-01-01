import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ColorModeImage(lightSrc, darkSrc, alt?)',
    'Provide light and dark image sources as metadata.',
    {
      alt: text('Jetset brand artwork'),
    },
    ({ alt }) => new UI.ColorModeImage('./docs/jetset-mark.png', './docs/jetset-mark.png', alt),
    'The current implementation uses darkSrc for src and exposes lightSrc as a data attribute.',
  ),
}
