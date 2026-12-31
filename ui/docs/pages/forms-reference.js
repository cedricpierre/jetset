import { Box, reactive } from '../../../dist/index.js'
import {
  Checkbox,
  CheckboxGroup,
  FormField,
  PinInput,
  RadioGroup,
  Select,
  Slider,
  Textarea,
  TextInput,
} from '../../components/index.js'
import { componentPage } from './component-doc.js'

export const CheckboxDocsPage = componentPage({
  name: 'Checkbox',
  category: 'Forms',
  description: 'A native checkbox for a single boolean choice.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { Checkbox, FormField } from './components/index.js'",
      create: () => {
        const enabled = reactive(false)
        return new Box([
          new FormField('Receive updates', new Checkbox(enabled)),
          new Box(() => (enabled.value ? 'Subscribed' : 'Not subscribed'), 'p'),
          new FormField(
            'Partial selection',
            new Checkbox(false, {
              indeterminate: true,
            }),
          ),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'checked',
      'boolean | reactive value | getter',
      'Native checked state.',
    ],
    [
      'label',
      'string',
      'Accessible name when not using a separate label.',
    ],
    [
      'color / size',
      'recipe keys',
      'Semantic color and dimensions.',
    ],
    [
      'disabled / invalid',
      'boolean',
      'Native disabled and accessible invalid states.',
    ],
    [
      'indeterminate',
      'boolean',
      'Native mixed state.',
    ],
    [
      'value',
      'string',
      'Native form submission value.',
    ],
  ],
  notes:
    'Bind a writable boolean to receive native change updates. For a visible label, compose with FormField or a native label.',
  theme: 'ui.tw.checkbox',
})

export const CheckboxGroupDocsPage = componentPage({
  name: 'CheckboxGroup',
  category: 'Forms',
  description: 'Choose multiple values from a list of string options.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { CheckboxGroup } from './components/index.js'",
      create: () => {
        const selected = reactive([
          'Email',
        ])
        return new Box([
          new CheckboxGroup(
            [
              'Email',
              'SMS',
              'Push',
            ],
            {
              label: 'Notification channels',
              selected,
            },
          ),
          new Box(() => selected.value.join(', ') || 'None selected', 'p'),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'options',
      'string[]',
      'Available labels and selection values.',
    ],
    [
      'label',
      'string (Options)',
      'Accessible fieldset name.',
    ],
    [
      'selected',
      'string[] | reactive value | getter',
      'Initial or controlled selection.',
    ],
  ],
  notes:
    'Selection updates a writable reference or component-owned initial array. Options are supplied at construction; a getter for selected is not written back.',
  theme: 'ui.tw.fieldGroup + ui.tw.checkbox',
})

export const RadioGroupDocsPage = componentPage({
  name: 'RadioGroup',
  category: 'Forms',
  description: 'Select one option from an exclusive native radio group.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { RadioGroup } from './components/index.js'",
      create: () => {
        const plan = reactive('standard')
        return new Box([
          new RadioGroup(
            'plan',
            [
              {
                label: 'Standard',
                value: 'standard',
                description: 'For personal projects',
              },
              {
                label: 'Team',
                value: 'team',
                description: 'For shared work',
              },
            ],
            plan,
            {
              label: 'Choose a plan',
              variant: 'card',
            },
          ),
          new Box(() => plan.value, 'p'),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'name',
      'string',
      'Shared native radio name.',
    ],
    [
      'options',
      'tuple[] | object[]',
      'Label, value and optional description; objects may specify disabled.',
    ],
    [
      'selected',
      'string | reactive value | getter',
      'Selected value.',
    ],
    [
      'label / description',
      'string',
      'Group legend and supporting copy.',
    ],
    [
      'orientation / variant',
      'vertical | horizontal; list | card',
      'Group arrangement and item treatment.',
    ],
    [
      'color / size / disabled',
      'recipe keys / boolean',
      'Appearance and group disabled state.',
    ],
    [
      'onChange',
      '(value) => void',
      'Called for the newly checked option.',
    ],
  ],
  notes:
    'Use a distinct group name for each separate choice. Pass a writable reference when the rest of the interface needs the current choice.',
  theme: 'ui.tw.radioGroup + ui.tw.radio',
})

export const SelectDocsPage = componentPage({
  name: 'Select',
  category: 'Forms',
  description: 'A native dropdown for choosing one or more options.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { FormField, Select } from './components/index.js'",
      create: () => {
        const country = reactive('be')
        return new Box([
          new FormField(
            'Country',
            new Select(
              'country',
              [
                [
                  'Belgium',
                  'be',
                ],
                [
                  'Netherlands',
                  'nl',
                ],
                {
                  label: 'France',
                  value: 'fr',
                  disabled: true,
                },
              ],
              country,
            ),
          ),
          new Box(() => country.value, 'p'),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'name',
      'string',
      'Native form name.',
    ],
    [
      'options',
      'string[] | tuple[] | object[]',
      'String labels/values or label, value and disabled metadata.',
    ],
    [
      'value',
      'string | string[] | reactive value | getter',
      'Selection; use an array in multiple mode.',
    ],
    [
      'placeholder',
      'string',
      'Optional disabled empty option, added at construction.',
    ],
    [
      'multiple',
      'boolean (false)',
      'Construction-time selection mode.',
    ],
    [
      'color / variant / size',
      'recipe keys',
      'Shared field styling.',
    ],
    [
      'invalid / disabled / highlight',
      'boolean',
      'Native disabled and shared visual states.',
    ],
  ],
  notes:
    'Native selects support platform keyboard and touch interaction. The multiple option is a construction-time mode: recreate the control to change it.',
  theme: 'ui.tw.field',
})

export const TextareaDocsPage = componentPage({
  name: 'Textarea',
  category: 'Forms',
  description: 'A multiline native text field.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { FormField, Textarea } from './components/index.js'",
      create: () => {
        const message = reactive('')
        return new Box([
          new FormField(
            'Message',
            new Textarea(message, {
              placeholder: 'Write a short message',
              rows: 4,
            }),
          ),
          new Box(() => `${message.value.length} characters`, 'p'),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'value',
      'string | reactive value | getter',
      'Initial or bound text.',
    ],
    [
      'placeholder',
      'string',
      'Native placeholder.',
    ],
    [
      'rows',
      'number (4)',
      'Initial visible rows.',
    ],
    [
      'readOnly / disabled',
      'boolean',
      'Native field states.',
    ],
    [
      'color / variant / size',
      'recipe keys',
      'Shared field recipe.',
    ],
    [
      'invalid / highlight',
      'boolean',
      'Invalid and forced focus appearance.',
    ],
  ],
  notes:
    'Use a real label in addition to the placeholder. Native vertical resizing is supported; automatic growth is not provided.',
  theme: 'ui.tw.field',
})

export const SliderDocsPage = componentPage({
  name: 'Slider',
  category: 'Forms',
  description: 'A native range input for bounded numeric choices.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { Slider } from './components/index.js'",
      create: () => {
        const level = reactive('40')
        return new Box([
          new Slider('volume', level, {
            min: 0,
            max: 100,
            step: 5,
            label: 'Volume',
          }),
          new Box(() => `${level.value}%`, 'p'),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'name',
      'string',
      'Native field name.',
    ],
    [
      'value',
      'string | reactive value | getter',
      'Native input value; read as a string.',
    ],
    [
      'min / max / step',
      'number (0 / 100 / 1)',
      'Native range constraints.',
    ],
    [
      'color / size',
      'recipe keys',
      'Track/control appearance.',
    ],
    [
      'disabled',
      'boolean',
      'Disables interaction.',
    ],
    [
      'label',
      'string',
      'Accessible name; defaults to name.',
    ],
  ],
  notes:
    'Native inputs report their value as a string. Convert it explicitly when numerical arithmetic is needed.',
  theme: 'ui.tw.slider',
})

export const FormFieldDocsPage = componentPage({
  name: 'FormField',
  category: 'Forms',
  description: 'Compose a label, a native form control and a supporting or error message.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { reactive } from '@jetset/jetset'\nimport { FormField, TextInput } from './components/index.js'",
      create: () => {
        const email = reactive('')
        return new FormField(
          'Email',
          new TextInput('email', email, {
            type: 'email',
          }).attr('required', true),
          {
            required: true,
            hint: 'Use your work email.',
            error: () => (email.value && !email.value.includes('@') ? 'Include an @ sign.' : ''),
          },
        )
      },
    },
  ],
  api: [
    [
      'label',
      'string',
      'Visible label text.',
    ],
    [
      'control',
      'Widget',
      'Native field receiving label and description associations.',
    ],
    [
      'hint / description',
      'string',
      'Supporting text; hint takes precedence.',
    ],
    [
      'error',
      'string | reactive value | getter',
      'Error message takes precedence over help.',
    ],
    [
      'required',
      'boolean',
      'Required indicator and ARIA state.',
    ],
    [
      'labelHidden',
      'boolean',
      'Visually hide the label while retaining it for assistive technology.',
    ],
    [
      'id',
      'string',
      'Optional explicit control ID; otherwise generated.',
    ],
  ],
  notes:
    'FormField associates the control and message through IDs. It does not validate values or set the native required constraint: set required on the control where appropriate.',
  theme: 'ui.tw.fieldGroup',
})

export const PinInputDocsPage = componentPage({
  name: 'PinInput',
  category: 'Forms',
  description: 'A group of single-digit fields for short numeric codes.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { PinInput } from './components/index.js'",
      create: () => {
        const status = reactive('Enter four digits')
        return new Box([
          new PinInput('verification', {
            length: 4,
            label: 'Verification code',
            onComplete: () => {
              status.value = 'Code entered'
            },
          }),
          new Box(status, 'p'),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'name',
      'string',
      'Prefix for individual field names.',
    ],
    [
      'length',
      'number (6)',
      'Number of digit fields, fixed at construction.',
    ],
    [
      'onComplete',
      '(code: string) => void',
      'Called when all digits are filled.',
    ],
    [
      'label',
      'string',
      'Accessible group and digit labels.',
    ],
    [
      'disabled / mask',
      'boolean',
      'Disable fields or display password characters.',
    ],
    [
      'size',
      'recipe key',
      'Shared field size.',
    ],
  ],
  notes:
    'Digit entry advances focus and empty Backspace moves backward. This component handles entry only; verification and security policy belong to the application.',
  theme: 'ui.tw.field + ui.tw.layout.row',
})
