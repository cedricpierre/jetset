import * as UI from '../../components/index.js'
import { define, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'DashboardSidebar(content, options)',
    'A dashboard-specific sidebar.',
    {
      width: keys(UI.ui.tw.sidebar.sizes, '16rem'),
      content: text('Projects'),
    },
    ({ content, ...options }) =>
      new UI.DashboardSidebar(
        [
          new UI.Heading(content, 3),
          new UI.Button('Overview', {
            variant: 'ghost',
          }),
        ],
        options,
      ),
  ),
}
