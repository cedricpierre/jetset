import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Timeline(items?)',
    'Display chronological activity.',
    {
      title: text('Deployment complete'),
      description: text('All changes are live.'),
    },
    ({ title, description }) =>
      new UI.Timeline([
        {
          time: '10:24',
          title,
          description,
        },
        {
          time: '09:48',
          title: 'Checks passed',
          description: 'Build validated.',
        },
      ]),
  ),
}
