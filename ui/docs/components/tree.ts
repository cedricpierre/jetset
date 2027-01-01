import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Tree(items, { onSelect })',
    'Present a simple selectable tree-like list.',
    {
      selected: text(''),
    },
    ({ selected }) =>
      new Box([
        new UI.Tree(
          [
            {
              label: 'src',
            },
            {
              label: 'components',
            },
            {
              label: 'README.md',
            },
          ],
          {
            onSelect: (item) => {
              selected.value = item.label
            },
          },
        ),
        new UI.Paragraph(() => (selected.value ? `Selected: ${selected.value}` : 'Select an item')),
      ]).class('grid gap-3'),
    'The current component is a flat list of tree actions, not a nested expanding tree.',
  ),
}
