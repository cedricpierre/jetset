import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'EditorMentionMenu(users, options)',
    'Display mention suggestions for users.',
    {
      name: text('Ada Lovelace'),
    },
    ({ name }) =>
      new UI.EditorMentionMenu([
        {
          label: name,
        },
        {
          label: 'Grace Hopper',
        },
      ]),
  ),
}
