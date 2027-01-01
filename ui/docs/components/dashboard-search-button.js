import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define } from '../playground-controls.js'

export default {
  playground: define(
    'DashboardSearchButton(onClick)',
    'Trigger a dashboard search action.',
    {},
    () => {
      const clicked = reactive(false)
      return new Box([
        new UI.DashboardSearchButton(() => {
          clicked.value = !clicked.value
        }),
        () => (clicked.value ? new UI.DashboardSearch() : null),
      ]).class('grid gap-3')
    },
  ),
}
