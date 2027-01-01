import * as UI from '../../components/index.js'
import { define, number } from '../playground-controls.js'

export default {
  playground: define(
    'ProgressGroup(items)',
    'Group several labeled progress indicators.',
    {
      value: number(75, [0, 25, 50, 75, 100]),
    },
    ({ value }) =>
      new UI.ProgressGroup([
        {
          label: 'Design',
          value,
        },
        {
          label: 'Development',
          value: 55,
        },
      ]),
  ),
}
