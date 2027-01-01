import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'DashboardPanel(content, { label })',
    'Contain a dashboard panel.',
    {
      label: text('Revenue'),
      amount: text('$48,290'),
    },
    ({ label, amount }) =>
      new UI.DashboardPanel(
        new Box([new UI.Paragraph(label), new UI.Heading(amount, 2), new UI.Progress(72)]).class(
          'grid gap-3 p-4',
        ),
        {
          label,
        },
      ),
  ),
}
