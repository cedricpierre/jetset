import * as UI from '../../components/index.js'
import { choice, colors, define, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'Avatar(name, { image, alt, text, icon, color, size, chip })',
    'Show an identity with initials, an icon, or an image.',
    {
      name: text('Ada Lovelace'),
      color: colors(),
      size: keys(UI.ui.tw.avatar.sizes, 'lg'),
      chip: choice('success', [false, 'primary', 'success', 'warning', 'error']),
    },
    ({ name, ...options }) => new UI.Avatar(name, options),
  ),
  api: [
    ['name', 'string', 'Used to derive up to two initials.'],
    ['image / alt', 'string', 'Image URL and accessible description; alt defaults to name.'],
    ['text / icon', 'string', 'Override initials or use a named icon.'],
    ['color / size', 'recipe keys', 'Semantic color and preset dimensions.'],
    ['chip', 'boolean | color', 'Optional status marker.'],
  ],
  notes:
    'The fallback is used when no image is supplied; image-load failures do not automatically swap to initials. Use an accurate accessible name.',
  theme: 'ui.tw.avatar',
}
