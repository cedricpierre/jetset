import { Box, reactive } from '../../../dist/index.js'
import { Button, Popover, Tooltip } from '../../components/index.js'
import { componentPage } from './component-doc.js'

export const PopoverDocsPage = componentPage({
  name: 'Popover',
  category: 'Overlay',
  description: 'A small disclosure panel associated with a trigger.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { Popover } from './components/index.js'",
      create: () => {
        const open = reactive(false)
        return new Box([
          new Popover('More information', 'This panel contains supporting information.', {
            open,
          }),
          new Box(() => (open.value ? 'Open' : 'Closed'), 'p'),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'label',
      'Content',
      'Summary/trigger content.',
    ],
    [
      'content',
      'Content',
      'Panel body.',
    ],
    [
      'placement',
      'string (bottom)',
      'Bottom applies the positioned popover recipe.',
    ],
    [
      'open',
      'boolean | reactive value | getter',
      'Initial or bound open state.',
    ],
    [
      'onToggle',
      '(open: boolean) => void',
      'Receives the native toggle state.',
    ],
  ],
  notes:
    'This is a details-based disclosure, not a fully managed floating dialog. Outside-click dismissal, focus trapping and collision detection are not provided.',
  theme: 'ui.tw.overlay',
})

export const TooltipDocsPage = componentPage({
  name: 'Tooltip',
  category: 'Overlay',
  description: 'Supplement a control with a short hover or focus description.',
  examples: [
    {
      title: 'Usage',
      imports: "import { Button, Tooltip } from './components/index.js'",
      create: () => {
        return new Tooltip(
          new Button('Info', {
            variant: 'outline',
          }),
          'Additional project information',
        )
      },
    },
  ],
  api: [
    [
      'content',
      'Content',
      'Trigger content; use a focusable control.',
    ],
    [
      'label',
      'Content',
      'Tooltip description.',
    ],
    [
      'placement',
      'top | bottom',
      'Tooltip position.',
    ],
  ],
  notes:
    'Visibility follows mouse and focus events. Do not put interactive content in a tooltip or rely on it as the sole label. Escape dismissal is not implemented.',
  theme: 'ui.tw.tooltip',
})
