import { Box } from '../../../dist/index.js'
import { Button, Card, designTokens } from '../../components/index.js'
import { componentPage } from './component-doc.js'

export const CardDocsPage = componentPage({
  name: 'Card',
  category: 'Elements',
  description: 'A surface for grouping related content into a clear, reusable section.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box } from '@jetset/jetset'\nimport { Button, Card, designTokens } from './components/index.js'",
      create: () =>
        new Box([
          new Card('A card can contain any widget or content.', {
            title: 'Project overview',
            description: 'A concise summary of the current project.',
            footer: new Button('View project', {
              size: 'sm',
            }),
          }),
          new Card(
            new Box('Inset content surface').style({
              padding: designTokens.space.medium,
            }),
            {
              variant: 'soft',
              inset: true,
            },
          ),
        ]).style({
          display: 'grid',
          gap: designTokens.space.medium,
          maxWidth: '36rem',
        }),
    },
  ],
  api: [
    [
      'content',
      'Widget | string',
      'Main card body.',
    ],
    [
      'title',
      'string',
      'Optional heading rendered in the card header.',
    ],
    [
      'description',
      'string',
      'Optional supporting text in the header.',
    ],
    [
      'header / footer',
      'Widget',
      'Custom header or footer content.',
    ],
    [
      'variant',
      'outline | soft | subtle',
      'Card surface treatment.',
    ],
    [
      'inset',
      'boolean',
      'Adds an inset surface treatment to the card.',
    ],
  ],
  notes:
    'Compose ordinary Jetset content in the body, header and footer. A card does not provide navigation or click behavior by itself.',
  theme: 'ui.tw.card',
})
