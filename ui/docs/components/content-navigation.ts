import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ContentNavigation(items, options)',
    'Display navigation actions for documentation.',
    {
      label: text('Getting started'),
    },
    ({ label }) =>
      new UI.ContentNavigation([
        {
          label,
        },
        {
          label: 'Reactivity',
        },
        {
          label: 'Components',
        },
      ]),
  ),
}
