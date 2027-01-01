import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ProseImage(src, alt, { caption })',
    'Display an image and optional caption in prose.',
    {
      alt: text('Jetset brand artwork'),
      caption: text('Native UI, built with Jetset'),
    },
    ({ alt, caption }) =>
      new UI.ProseImage('./docs/jetset-mark.png', alt, {
        caption,
      }),
  ),
}
