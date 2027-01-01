import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'InputTags(name, tags?, onAdd)',
    'Display tags and emit newly entered tags.',
    {
      tag: text('Design'),
      added: text(''),
    },
    ({ tag, added }) =>
      new Box([
        new UI.InputTags('tags', [tag, 'Development'], (value) => {
          added.value = value
        }),
        new UI.Paragraph(() =>
          added.value ? `Added: ${added.value}` : 'Press Enter to add a tag.',
        ),
      ]).class('grid gap-3'),
    'The caller receives new tag values; the component does not append them automatically.',
  ),
}
