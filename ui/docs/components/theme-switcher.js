import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ThemeSwitcher(content, theme?)',
    'Apply a scoped light or dark styling class.',
    {
      theme: choice('dark', ['dark', 'light']),
      content: text('Theme preview'),
    },
    ({ content, theme }) => new UI.ThemeSwitcher(new Box(content).class('p-8'), theme),
  ),
}
