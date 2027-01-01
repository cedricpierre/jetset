import * as UI from '../../components/index.js'
import { define, flag, text } from '../playground-controls.js'

export default {
  playground: define(
    'Collapsible(label, content, { open })',
    'Reveal or hide content with native details.',
    {
      label: text('Show details'),
      content: text('Additional information lives here.'),
      open: flag(true),
    },
    ({ label, content, open }) =>
      new UI.Collapsible(label, content, {
        open,
      }),
  ),
  api: [
    ['label', 'Content', 'Native summary content.'],
    ['content', 'Content', 'Disclosure body.'],
    ['open', 'boolean | reactive value | getter', 'Initial or bound open state.'],
  ],
  notes:
    'The native details and summary elements provide disclosure behavior. Use a short, descriptive summary.',
  theme: 'ui.tw.collapsible',
}
