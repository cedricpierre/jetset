import * as UI from '../../components/index.js'
import { define, flag, number, sizes } from '../playground-controls.js'

export default {
  playground: define(
    'PinInput(name, { length, onComplete, label, disabled, mask, size })',
    'Enter a one-time code across separate input fields.',
    {
      length: number(6, [4, 6, 8], true),
      mask: flag(),
      disabled: flag(),
      size: sizes(),
    },
    (props) => new UI.PinInput('code', props),
  ),
  api: [
    ['name', 'string', 'Prefix for individual field names.'],
    ['length', 'number (6)', 'Number of digit fields, fixed at construction.'],
    ['onComplete', '(code: string) => void', 'Called when all digits are filled.'],
    ['label', 'string', 'Accessible group and digit labels.'],
    ['disabled / mask', 'boolean', 'Disable fields or display password characters.'],
    ['size', 'recipe key', 'Shared field size.'],
  ],
  notes:
    'Digit entry advances focus and empty Backspace moves backward. This component handles entry only; verification and security policy belong to the application.',
  theme: 'ui.tw.field + ui.tw.layout.row',
}
