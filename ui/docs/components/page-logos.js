import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageLogos(names)',
    'Display partner or technology names.',
    {
      name: text('Jetset'),
    },
    ({ name }) => new UI.PageLogos([name, 'Bun', 'TypeScript']),
  ),
}
