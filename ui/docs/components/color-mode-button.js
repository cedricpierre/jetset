import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define } from '../playground-controls.js'

export default {
  playground: define(
    'ColorModeButton(onToggle, mode?)',
    'An action labeled for the supplied appearance mode.',
    {
      mode: choice('dark', ['dark', 'light'], true),
    },
    ({ mode }) => {
      const switched = reactive(false)
      return new Box([
        new UI.ColorModeButton(() => {
          switched.value = !switched.value
        }, mode),
        new UI.Paragraph(() => (switched.value ? 'Toggle requested' : '')),
      ]).class('grid gap-3')
    },
    'The caller owns mode changes.',
  ),
}
