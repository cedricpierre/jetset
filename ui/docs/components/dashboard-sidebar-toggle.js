import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define } from '../playground-controls.js'

export default {
  playground: define(
    'DashboardSidebarToggle(onClick)',
    'A toggle action intended to open or close a sidebar.',
    {},
    () => {
      const visible = reactive(false)
      return new Box([
        new UI.DashboardSidebarToggle((value) => {
          visible.value = value
        }),
        () => (visible.value ? new UI.Sidebar('Navigation') : null),
      ]).class('grid gap-3')
    },
  ),
}
