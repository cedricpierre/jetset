import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'CommandPalette(commands, { onSelect })',
    'Present a list of command actions and a search field.',
    {
      selected: text(''),
    },
    ({ selected }) =>
      new Box([
        new UI.CommandPalette(
          [
            {
              label: 'Open settings',
            },
            {
              label: 'Create project',
            },
            {
              label: 'Find file',
            },
          ],
          {
            onSelect: (item) => {
              selected.value = item.label
            },
          },
        ),
        new UI.Paragraph(() => selected.value || 'Select a command'),
      ]).class('grid gap-3'),
    'Search is case-insensitive. Use Arrow Down/Up to move between results and Enter to select. For rich labels, provide searchText explicitly.',
  ),
}
