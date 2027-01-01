import * as UI from '../../components/index.js'
import { define, flag, text } from '../playground-controls.js'

export default {
  playground: define(
    'AccordionItem(title, content, { open })',
    'An individual expandable section.',
    {
      title: text('Read more'),
      content: text('This is the expanded content.'),
      open: flag(true),
    },
    ({ title, content, open }) =>
      new UI.AccordionItem(title, content, {
        open,
      }),
  ),
  api: [
    ['title', 'Content', 'Summary content.'],
    ['content', 'Content', 'Expandable body.'],
    ['open', 'boolean | reactive value | getter', 'Initial or bound disclosure state.'],
  ],
  notes: 'Use a clear summary. Native disclosure behavior is supplied by Details.',
  theme: 'ui.tw.accordion',
}
