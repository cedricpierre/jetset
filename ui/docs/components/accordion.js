import * as UI from '../../components/index.js'
import { define, flag } from '../playground-controls.js'

export default {
  playground: define(
    'Accordion(items?, { multiple, label })',
    'Group expandable sections in an accordion.',
    {
      multiple: flag(true),
      firstOpen: flag(true),
      secondOpen: flag(),
    },
    ({ multiple, firstOpen, secondOpen }) =>
      new UI.Accordion(
        [
          {
            title: 'What is Jetset?',
            content: 'A native, fine-grained UI framework.',
            open: firstOpen,
          },
          {
            title: 'How does it work?',
            content: 'Bindings update the DOM directly.',
            open: secondOpen,
          },
        ],
        {
          multiple,
        },
      ),
  ),
  api: [
    ['items', 'object[]', 'Each item has title, content and optional open state.'],
    ['multiple', 'boolean (true)', 'Allow several sections to remain expanded.'],
    ['label', 'string (Accordion)', 'Accessible group name.'],
  ],
  notes:
    'Sections use native details/summary. With multiple false, opening one closes its siblings.',
  theme: 'ui.tw.accordion',
}
