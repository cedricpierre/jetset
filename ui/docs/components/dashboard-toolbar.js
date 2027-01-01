import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'DashboardToolbar(content)',
    'Arrange dashboard actions in a toolbar.',
    {
      label: text('New project'),
    },
    ({ label }) =>
      new UI.DashboardToolbar([
        new UI.Input('filter', '', {
          placeholder: 'Filter projects',
        }),
        new UI.Button(label, {
          icon: 'plus',
        }),
      ]),
  ),
}
