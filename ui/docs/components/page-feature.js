import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageFeature(title, description, icon)',
    'Describe a product feature.',
    {
      title: text('Native by design'),
      description: text('No virtual DOM, only direct bindings.'),
      icon: choice('sparkle', ['sparkle', 'check', 'arrow']),
    },
    ({ title, description, icon }) => new UI.PageFeature(title, description, new UI.Icon(icon)),
  ),
}
