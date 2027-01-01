import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import {
  choice,
  colors,
  define,
  field,
  flag,
  keys,
  number,
  orientation,
  sizes,
  text,
} from './controls.js'

export const forms = {
  Checkbox: define(
    'Checkbox(checked, { label, color, size, disabled, indeterminate, value, invalid })',
    'Toggle a native checkbox.',
    {
      checked: flag(true),
      label: text('Accept terms'),
      color: colors(),
      size: sizes(),
      disabled: flag(),
      indeterminate: flag(),
      invalid: flag(),
    },
    ({ checked, ...options }) =>
      new Box([new UI.Checkbox(checked, options), options.label], 'label').class(
        'flex items-center gap-3',
      ),
  ),
  CheckboxGroup: define(
    'CheckboxGroup(options, { label, selected })',
    'Select multiple choices using native checkboxes.',
    {
      label: text('Notifications'),
      selected: choice(['Email'], [[], ['Email'], ['SMS'], ['Email', 'SMS']]),
    },
    (props) => new UI.CheckboxGroup(['Email', 'SMS'], props),
  ),
  ColorPicker: define(
    'ColorPicker(name, value?, { disabled, size, label })',
    'Choose a color using the native browser picker.',
    {
      value: text('#34d399'),
      disabled: flag(),
      size: keys(UI.ui.tw.colorPicker.sizes, 'md'),
    },
    ({ value, ...options }) => new UI.ColorPicker('accent', value, options),
  ),
  FileUpload: define(
    'FileUpload(name, { accept, multiple, required, ...fieldOptions })',
    'Choose local files with the native file input.',
    {
      accept: choice('*/*', ['*/*', 'image/*', 'application/pdf']),
      multiple: flag(),
      required: flag(),
      ...field(),
    },
    (props) => new UI.FileUpload('files', props),
  ),
  Form: define(
    'Form(content, onSubmit)',
    'Compose a native form and handle submission.',
    {
      label: text('Send feedback'),
    },
    ({ label }) =>
      new UI.Form(
        [
          new UI.Input('feedback', '', {
            placeholder: 'Your feedback',
          }),
          new UI.Button(label).attr('type', 'submit'),
        ],
        (event) => {
          event.currentTarget.reset()
        },
      ),
  ),
  FormField: define(
    'FormField(label, control, { hint, error, required, description, labelHidden, id })',
    'Associate a form control with its label, help and error.',
    {
      label: text('Email address'),
      hint: text('We will never share your address.'),
      error: text(''),
      required: flag(true),
      labelHidden: flag(),
    },
    ({ label, ...options }) =>
      new UI.FormField(
        label,
        new UI.Input('email', '', {
          type: 'email',
          placeholder: 'you@example.com',
        }),
        options,
      ),
  ),
  Input: define(
    'Input(name, value, { type, placeholder, readOnly, ...fieldOptions })',
    'A native input with shared field recipes.',
    {
      value: text(''),
      type: choice('text', ['text', 'email', 'password', 'search', 'tel', 'url']),
      placeholder: text('Enter something…'),
      readOnly: flag(),
      ...field(),
    },
    ({ value, ...options }) => new UI.Input('demo', value, options),
  ),
  InputDate: define(
    'InputDate(name, value, options)',
    'Pick a date using native browser controls.',
    {
      value: text('2027-01-01'),
      ...field(),
    },
    ({ value, ...options }) => new UI.InputDate('date', value, options),
  ),
  InputMenu: define(
    'InputMenu(name, options, value, config)',
    'A native select-style input menu.',
    {
      value: choice('design', ['design', 'engineering', 'product']),
      ...field(),
    },
    ({ value, ...config }) =>
      new UI.InputMenu(
        'team',
        [
          ['Design', 'design'],
          ['Engineering', 'engineering'],
          ['Product', 'product'],
        ],
        value,
        config,
      ),
    'This component currently uses the native Select implementation, not a searchable combobox.',
  ),
  InputNumber: define(
    'InputNumber(name, value, { min, max, step, ...fieldOptions })',
    'Enter a number with native increment controls.',
    {
      value: text('12'),
      min: number(0, [0, 5]),
      max: number(100, [20, 100, 1000]),
      step: number(1, [1, 2, 5]),
      ...field(),
    },
    ({ value, ...options }) => new UI.InputNumber('quantity', value, options),
  ),
  InputRating: define(
    'InputRating(value?, { max, onChange, label, disabled, readOnly, size })',
    'Choose a rating with star buttons.',
    {
      value: number(3, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
      max: number(5, [3, 5, 10], true),
      size: keys(UI.ui.tw.rating.sizes, 'md'),
      disabled: flag(),
      readOnly: flag(),
    },
    ({ value, ...options }) => new UI.InputRating(value, options),
  ),
  InputTags: define(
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
  InputTime: define(
    'InputTime(name, value, { step, ...fieldOptions })',
    'Pick a time using a native time input.',
    {
      value: text('09:30'),
      step: number(60, [1, 60, 900]),
      ...field(),
    },
    ({ value, ...options }) => new UI.InputTime('time', value, options),
  ),
  Listbox: define(
    'Listbox(name, options, value, { size, disabled, multiple, invalid, color })',
    'A native list of visible selectable options.',
    {
      value: choice('design', ['design', 'engineering', 'product']),
      color: colors(),
      size: sizes(),
      disabled: flag(),
      invalid: flag(),
    },
    ({ value, ...options }) =>
      new UI.Listbox(
        'team',
        [
          ['Design', 'design'],
          ['Engineering', 'engineering'],
          ['Product', 'product'],
        ],
        value,
        options,
      ),
  ),
  PinInput: define(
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
  Radio: define(
    'Radio(name, value, selected, { color, size, disabled, label })',
    'A single native radio option.',
    {
      selected: choice('monthly', ['monthly', 'yearly']),
      color: colors(),
      size: sizes(),
      disabled: flag(),
    },
    ({ selected, ...options }) =>
      new Box(
        [
          new UI.Radio('billing', 'monthly', selected, {
            ...options,
            label: 'Monthly',
          }),
          'Monthly',
        ],
        'label',
      ).class('flex items-center gap-3'),
  ),
  RadioGroup: define(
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
  Select: define(
    'Select(name, options, value, { placeholder, multiple, ...fieldOptions })',
    'Choose from predefined options using a native select.',
    {
      value: choice('design', ['design', 'engineering', 'product']),
      ...field(),
    },
    ({ value, ...options }) =>
      new UI.Select(
        'team',
        [
          ['Design', 'design'],
          ['Engineering', 'engineering'],
          ['Product', 'product'],
        ],
        value,
        options,
      ),
  ),
  SelectMenu: define(
    'SelectMenu(name, options, value, config)',
    'A styled native select for choosing an item.',
    {
      value: choice('design', ['design', 'engineering', 'product']),
      ...field(),
    },
    ({ value, ...options }) =>
      new UI.SelectMenu(
        'team',
        [
          ['Design', 'design'],
          ['Engineering', 'engineering'],
          ['Product', 'product'],
        ],
        value,
        options,
      ),
    'Currently uses the native Select implementation.',
  ),
  Slider: define(
    'Slider(name, value, { min, max, step, color, size, disabled, label })',
    'Select a value on a native range input.',
    {
      value: text('42'),
      min: number(0, [0, 10]),
      max: number(100, [50, 100, 200]),
      step: number(1, [1, 5, 10]),
      color: colors(),
      size: sizes(),
      disabled: flag(),
    },
    ({ value, ...options }) => new UI.Slider('volume', value, options),
  ),
  Switch: define(
    'Switch(checked?, onChange?, { label, description, size, color, disabled })',
    'Toggle a boolean setting with a switch.',
    {
      checked: flag(true),
      label: text('Notifications'),
      description: text('Receive updates by email.'),
      size: keys(UI.ui.tw.switch.sizes, 'md'),
      color: colors(),
      disabled: flag(),
    },
    ({ checked, ...options }) => new UI.Switch(checked, undefined, options),
  ),
  Textarea: define(
    'Textarea(value, { placeholder, rows, readOnly, ...fieldOptions })',
    'A multiline native text input.',
    {
      value: text(''),
      placeholder: text('Write a message…'),
      rows: number(4, [2, 4, 6, 8]),
      readOnly: flag(),
      ...field(),
    },
    ({ value, ...options }) => new UI.Textarea(value, options),
  ),
}
