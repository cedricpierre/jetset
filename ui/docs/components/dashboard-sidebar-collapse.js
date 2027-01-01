import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define } from '../playground-controls.js'

export default {
  playground: define(
    'DashboardSidebarCollapse(onClick)',
    'Trigger a sidebar collapse callback.',
    {},
    () => {
      const collapsed = reactive(false)
      return new Box([
        new UI.DashboardSidebarCollapse((value) => {
          collapsed.value = value
        }),
        new UI.Paragraph(() => (collapsed.value ? 'Collapsed' : 'Expanded')),
      ]).class('grid gap-3')
    },
  ),
}
