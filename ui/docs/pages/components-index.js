import { Box } from '../../../dist/index.js'
import {
  Badge,
  Card,
  designTokens,
  Page,
  PageGrid,
  PageHeader,
  PageSection,
  Paragraph,
  ui,
} from '../../components/index.js'

const groups = [
  {
    title: 'Elements',
    description: 'The building blocks used throughout an interface.',
    names: [
      'Alert',
      'Button',
      'Badge',
      'Card',
      'Chip',
      'Avatar',
      'Progress',
      'Skeleton',
    ],
  },
  {
    title: 'Forms',
    description: 'Inputs and controls for collecting user information.',
    names: [
      'Input',
      'Textarea',
      'Select',
      'Checkbox',
      'Radio',
      'Switch',
      'Slider',
    ],
  },
  {
    title: 'Typography',
    description: 'Readable content primitives and documentation styles.',
    names: [
      'Heading',
      'Paragraph',
      'ProseCode',
      'ProsePre',
      'ProseList',
      'ProseBlockquote',
    ],
  },
]

export class ComponentsIndexPage extends Page {
  constructor() {
    super([
      new PageHeader(
        'Components',
        'A catalog of native Jetset UI components, organized by role. Start with a few documented examples, then explore the rest of the library.',
        [
          new Badge('Preview · 4 guides', {
            color: 'primary',
          }),
        ],
      ),
      ...groups.map(
        (group) =>
          new PageSection(
            group.title,
            new PageGrid(
              group.names.map((name) =>
                new Card([
                  new Box(name, 'strong').style(ui.text.heading),
                  new Paragraph(group.description),
                ]).style({
                  padding: designTokens.space.medium,
                }),
              ),
            ),
            group.description,
          ),
      ),
    ])
    this.style({
      ...ui.layout.page,
      ...ui.layout.stack,
      padding: '3rem 1.5rem 5rem',
    })
  }
}
