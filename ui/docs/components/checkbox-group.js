import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'CheckboxGroup(options, { label, selected })',
    'Select multiple choices using native checkboxes.',
    {
      label: text('Notifications'),
      selected: choice(['Email'], [[], ['Email'], ['SMS'], ['Email', 'SMS']]),
    },
    (props) => new UI.CheckboxGroup(['Email', 'SMS'], props),
  ),
  api: [
    ['options', 'string[]', 'Available labels and selection values.'],
    ['label', 'string (Options)', 'Accessible fieldset name.'],
    ['selected', 'string[] | reactive value | getter', 'Initial or controlled selection.'],
  ],
  notes:
    'Selection updates a writable reference or component-owned initial array. Options are supplied at construction; a getter for selected is not written back.',
  theme: 'ui.tw.fieldGroup + ui.tw.checkbox',
}
