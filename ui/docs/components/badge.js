import * as UI from '../../components/index.js'
import { choice, colors, define, flag, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'Badge(content, { color, variant, size, icon, dot, leading, trailing })',
    'A compact label for status, tags or metadata.',
    {
      content: text('In progress'),
      color: colors(),
      variant: keys(UI.ui.tw.badge.colors.primary, 'subtle'),
      size: keys(UI.ui.tw.badge.sizes, 'md'),
      dot: flag(true),
      icon: choice('', ['', 'check', 'sparkle', 'warning']),
    },
    ({ content, ...options }) => new UI.Badge(content, options),
  ),
  api: [
    ['content', 'string | Widget', 'Badge label or composed content.'],
    [
      'color',
      'primary | secondary | success | info | warning | error | neutral',
      'Semantic color family.',
    ],
    ['variant', 'solid | soft | subtle | outline', 'Visual treatment for the selected color.'],
    ['size', 'xs | sm | md | lg', 'Badge dimensions and text size.'],
    [
      'icon / leading / trailing',
      'string | Widget',
      'Optional leading icon/content and trailing content.',
    ],
    ['dot', 'boolean', 'Shows a semantic status dot before the label.'],
  ],
  notes:
    'Badge is a status label, not a clickable control. Use text as well as color to communicate the state.',
  theme: 'ui.tw.badge',
}
