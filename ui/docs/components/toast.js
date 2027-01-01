import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Toast(title, description?)',
    'Display a short status message.',
    {
      title: text('Changes saved'),
      description: text('Your preferences have been updated.'),
    },
    ({ title, description }) =>
      new UI.Toast(title, description).style({
        position: 'relative',
        bottom: 'auto',
        right: 'auto',
      }),
    'This renders a status surface; timed dismissal and queues belong to the caller.',
  ),
}
