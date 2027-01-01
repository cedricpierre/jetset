import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Tooltip(content, label, { placement })',
    'Show a short explanation on hover or focus.',
    {
      content: text('Hover or focus me'),
      label: text('Additional information'),
      placement: choice('top', ['top', 'bottom']),
    },
    ({ content, label, placement }) =>
      new UI.Tooltip(
        new UI.Button(content, {
          variant: 'outline',
        }),
        label,
        {
          placement,
        },
      ),
  ),
  api: [
    ['content', 'Content', 'Trigger content; use a focusable control.'],
    ['label', 'Content', 'Tooltip description.'],
    ['placement', 'top | bottom', 'Tooltip position.'],
  ],
  notes:
    'Visibility follows mouse and focus events. Do not put interactive content in a tooltip or rely on it as the sole label. Escape dismissal is not implemented.',
  theme: 'ui.tw.tooltip',
}
