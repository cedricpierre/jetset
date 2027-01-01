import * as UI from '../../components/index.js'
import { choice, define, flag, text } from '../playground-controls.js'

export default {
  playground: define(
    'Popover(label, content, { placement, open, onToggle })',
    'Reveal additional content from a trigger.',
    {
      label: text('More information'),
      content: text('A popover can contain any Jetset content.'),
      placement: choice('bottom', ['bottom', 'inline']),
      open: flag(false),
    },
    ({ label, content, ...options }) => new UI.Popover(label, new UI.Paragraph(content), options),
  ),
  api: [
    ['label', 'Content', 'Summary/trigger content.'],
    ['content', 'Content', 'Panel body.'],
    ['placement', 'string (bottom)', 'Bottom applies the positioned popover recipe.'],
    ['open', 'boolean | reactive value | getter', 'Initial or bound open state.'],
    ['onToggle', '(open: boolean) => void', 'Receives the native toggle state.'],
  ],
  notes:
    'This is a details-based disclosure, not a fully managed floating dialog. Outside-click dismissal, focus trapping and collision detection are not provided.',
  theme: 'ui.tw.overlay',
}
