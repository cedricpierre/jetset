import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define } from '../playground-controls.js'

export default {
  playground: define(
    'DashboardResizeHandle()',
    'A visual and focusable divider between dashboard panels.',
    {},
    () =>
      new Box([
        new UI.Card('First panel'),
        new UI.DashboardResizeHandle(),
        new UI.Card('Second panel'),
      ]).class('flex items-stretch gap-2'),
    'The handle currently provides a divider, not actual drag-to-resize behavior.',
  ),
}
