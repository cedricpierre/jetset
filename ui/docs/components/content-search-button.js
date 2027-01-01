import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define } from '../playground-controls.js'

export default {
  playground: define('ContentSearchButton(onClick)', 'Trigger documentation search.', {}, () => {
    const open = reactive(false)
    return new Box([
      new UI.ContentSearchButton(() => {
        open.value = !open.value
      }),
      () =>
        open.value
          ? new UI.ContentSearch([
              {
                label: 'Components',
              },
            ])
          : null,
    ]).class('grid gap-3')
  }),
}
