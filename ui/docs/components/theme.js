import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Theme(content, { mode, primary })',
    'Apply a scoped mode class and primary color token.',
    {
      mode: choice('dark', ['dark', 'light']),
      primary: choice('#34d399', ['#34d399', '#60a5fa', '#f59e0b', '#a78bfa']),
      content: text('Themed content'),
    },
    ({ content, ...options }) =>
      new UI.Theme(
        new Box([new Box(content, 'p'), new UI.Button('Action')]).class('grid gap-3 p-4'),
        options,
      ),
  ),
}
