import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define } from '../playground-controls.js'

export default {
  playground: define(
    'ProseHr()',
    'Separate sections of prose with a horizontal rule.',
    {},
    () =>
      new Box([
        new UI.ProseParagraph('Before the rule'),
        new UI.ProseHr(),
        new UI.ProseParagraph('After the rule'),
      ]),
  ),
}
