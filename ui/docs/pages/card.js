import { Box } from '../../../dist/index.js'
import { Button, Card, designTokens } from '../../components/index.js'
import { ComponentDocsPage } from './component-doc.js'

export class CardDocsPage extends ComponentDocsPage {
  constructor() {
    super({
      name: 'Card',
      category: 'Elements',
      description: 'A surface for grouping related content into a clear, reusable section.',
      preview: new Box([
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
      source:
        "import { Card } from './components/index.js'\n\nnew Card('Card content', {\n  title: 'Project overview',\n  description: 'A short summary.',\n  footer: actions,\n  variant: 'outline',\n})",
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
    })
  }
}
