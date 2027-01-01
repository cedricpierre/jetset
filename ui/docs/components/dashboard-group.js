import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'DashboardGroup(content)',
    'Lay out dashboard navigation and main content.',
    {
      title: text('Overview'),
    },
    ({ title }) =>
      new UI.DashboardGroup([
        new UI.DashboardSidebar('Navigation'),
        new UI.DashboardPanel(new UI.Heading(title, 3)),
      ]).style({
        minHeight: '0',
      }),
  ),
}
