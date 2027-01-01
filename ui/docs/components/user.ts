import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'User(name, { description, image })',
    'Show a user identity and supporting text.',
    {
      name: text('Ada Lovelace'),
      description: text('Software engineer'),
    },
    ({ name, ...options }) => new UI.User(name, options),
  ),
}
