import { Box } from '../../../dist/index.js'
import { Alert, ui } from '../../components/index.js'
import { componentPage } from './component-doc.js'

export const AlertDocsPage = componentPage({
  name: 'Alert',
  category: 'Elements',
  description: 'A non-interruptive message for status, guidance and feedback.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box } from '@jetset/jetset'\nimport { Alert, ui } from './components/index.js'",
      create: () =>
        new Box([
          new Alert('Information', 'A new version is available.', {
            color: 'info',
          }),
          new Alert('Success', 'Your changes have been saved.', {
            color: 'success',
            variant: 'solid',
          }),
          new Alert('Attention', 'Review the highlighted fields.', {
            color: 'warning',
            variant: 'outline',
          }),
          new Alert('Error', 'The request could not be completed.', {
            color: 'error',
          }),
        ]).class(ui.tw.layout.stack),
    },
  ],
  api: [
    [
      'title',
      'string',
      'Short status heading.',
    ],
    [
      'description',
      'string',
      'Supporting message.',
    ],
    [
      'color',
      'info | success | warning | error | primary',
      'Semantic tone.',
    ],
    [
      'variant',
      'soft | subtle | outline | solid',
      'Surface and border treatment.',
    ],
    [
      'icon',
      'string | boolean',
      'Named icon, default icon or false to hide it.',
    ],
    [
      'action',
      'Content',
      'Optional action content.',
    ],
    [
      'onClose / closeLabel',
      '(event) => void / string',
      'Close action and its accessible label.',
    ],
  ],
  notes:
    'Use alert tones for status and feedback, not color alone. onClose receives the close event; the caller decides how to remove the alert.',
  theme: 'ui.tw.alert',
})
