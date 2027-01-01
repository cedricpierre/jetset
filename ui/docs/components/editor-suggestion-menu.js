import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'EditorSuggestionMenu(items, options)',
    'Show suggested editing actions.',
    {
      label: text('Insert heading'),
    },
    ({ label }) =>
      new UI.EditorSuggestionMenu([
        {
          label,
        },
        {
          label: 'Insert list',
        },
      ]),
  ),
}
