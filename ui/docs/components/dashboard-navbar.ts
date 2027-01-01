import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'DashboardNavbar(content)',
    'Display the primary dashboard navigation bar.',
    {
      title: text('Workspace'),
    },
    ({ title }) => new UI.DashboardNavbar([new UI.Heading(title, 3), new UI.Badge('Pro')]),
  ),
}
