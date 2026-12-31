import { Box } from '../../../dist/index.js'
import { Badge, ui } from '../../components/index.js'
import { componentPage } from './component-doc.js'

export const BadgeDocsPage = componentPage({
  name: 'Badge',
  category: 'Elements',
  description: 'A compact label for status, category and counts.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box } from '@jetset/jetset'\nimport { Badge, ui } from './components/index.js'",
      create: () =>
        new Box([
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
    },
  ],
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
  notes:
    'Badge is a status label, not a clickable control. Use text as well as color to communicate the state.',
  theme: 'ui.tw.badge',
})
