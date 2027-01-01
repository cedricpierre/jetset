import * as UI from '../../components/index.js'
import { define, flag, keys, text } from '../playground-controls.js'

export default {
  playground: define(
    'Card(content, { inset, variant, title, description, header, footer })',
    'Group related content with optional header and footer.',
    {
      content: text('Your project is ready for its next milestone.'),
      title: text('Project overview'),
      description: text('Workspace settings'),
      inset: flag(),
      variant: keys(UI.ui.tw.card.variants, 'outline'),
    },
    ({ content, ...options }) => new UI.Card(content, options),
  ),
  api: [
    ['content', 'Widget | string', 'Main card body.'],
    ['title', 'string', 'Optional heading rendered in the card header.'],
    ['description', 'string', 'Optional supporting text in the header.'],
    ['header / footer', 'Widget', 'Custom header or footer content.'],
    ['variant', 'outline | soft | subtle', 'Card surface treatment.'],
    ['inset', 'boolean', 'Adds an inset surface treatment to the card.'],
  ],
  notes:
    'Compose ordinary Jetset content in the body, header and footer. A card does not provide navigation or click behavior by itself.',
  theme: 'ui.tw.card',
}
