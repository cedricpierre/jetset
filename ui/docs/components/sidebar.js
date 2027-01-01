import * as UI from '../../components/index.js'
import { define, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'Sidebar(content, { width })',
    'A sidebar with preset widths.',
    {
      content: text('Navigation'),
      width: keys(UI.ui.tw.sidebar.sizes, '16rem'),
    },
    ({ content, ...options }) =>
      new UI.Sidebar(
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
