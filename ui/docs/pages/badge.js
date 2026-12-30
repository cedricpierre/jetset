import { Box } from '../../../dist/index.js'
import { Badge, ui } from '../../components/index.js'
import { ComponentDocsPage } from './component-doc.js'

export class BadgeDocsPage extends ComponentDocsPage {
  constructor() {
    super({
      name: 'Badge',
      category: 'Elements',
      description: 'A compact label for status, category and counts.',
      preview: new Box([
        new Badge('Primary', {
          color: 'primary',
          variant: 'solid',
        }),
        new Badge('Success', {
          color: 'success',
          variant: 'soft',
        }),
        new Badge('Draft', {
          color: 'warning',
          dot: true,
        }),
        new Badge('Neutral', {
          color: 'neutral',
          variant: 'outline',
          size: 'lg',
        }),
      ]).class(ui.tw.layout.row),
      source:
        "import { Badge } from './components/index.js'\n\nnew Badge('Published', {\n  color: 'success',\n  variant: 'soft',\n  size: 'md',\n})",
      api: [
        [
          'content',
          'string | Widget',
          'Badge label or composed content.',
        ],
        [
          'color',
          'primary | secondary | success | info | warning | error | neutral',
          'Semantic color family.',
        ],
        [
          'variant',
          'solid | soft | subtle | outline',
          'Visual treatment for the selected color.',
        ],
        [
          'size',
          'xs | sm | md | lg',
          'Badge dimensions and text size.',
        ],
        [
          'icon / leading / trailing',
          'string | Widget',
          'Optional leading icon/content and trailing content.',
        ],
        [
          'dot',
          'boolean',
          'Shows a semantic status dot before the label.',
        ],
      ],
    })
  }
}
