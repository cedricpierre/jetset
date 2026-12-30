import { Box } from '../../../dist/index.js'
import { Alert, ui } from '../../components/index.js'
import { ComponentDocsPage } from './component-doc.js'

export class AlertDocsPage extends ComponentDocsPage {
  constructor() {
    super({
      name: 'Alert',
      category: 'Elements',
      description: 'A non-interruptive message for status, guidance and feedback.',
      preview: new Box([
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
      source:
        "import { Alert } from './components/index.js'\n\nnew Alert(\n  'Changes saved',\n  'Your settings have been updated.',\n  { color: 'success' },\n)",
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
          'icon / action / onClose',
          'Widget | string | (event) => void',
          'Optional icon, action content and dismiss callback.',
        ],
      ],
    })
  }
}
