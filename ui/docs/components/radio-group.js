import * as UI from '../../components/index.js'
import { choice, colors, define, flag, orientation, sizes, text } from '../playground-controls.js'

export default {
  playground: define(
    'RadioGroup(name, options, selected, { label, description, orientation, variant, color, size, disabled, onChange })',
    'Select exactly one option from a group.',
    {
      selected: choice('monthly', ['monthly', 'yearly']),
      label: text('Billing cycle'),
      description: text('Choose how often to pay.'),
      orientation: orientation('vertical'),
      variant: choice('list', ['list', 'card']),
      color: colors(),
      size: sizes(),
      disabled: flag(),
    },
    ({ selected, ...options }) =>
      new UI.RadioGroup(
        'plan',
        [
          ['Monthly', 'monthly', 'Flexible billing'],
          ['Yearly', 'yearly', 'Save 20%'],
        ],
        selected,
        options,
      ),
  ),
  api: [
    ['name', 'string', 'Shared native radio name.'],
    [
      'options',
      'tuple[] | object[]',
      'Label, value and optional description; objects may specify disabled.',
    ],
    ['selected', 'string | reactive value | getter', 'Selected value.'],
    ['label / description', 'string', 'Group legend and supporting copy.'],
    [
      'orientation / variant',
      'vertical | horizontal; list | card',
      'Group arrangement and item treatment.',
    ],
    ['color / size / disabled', 'recipe keys / boolean', 'Appearance and group disabled state.'],
    ['onChange', '(value) => void', 'Called for the newly checked option.'],
  ],
  notes:
    'Use a distinct group name for each separate choice. Pass a writable reference when the rest of the interface needs the current choice.',
  theme: 'ui.tw.radioGroup + ui.tw.radio',
}
