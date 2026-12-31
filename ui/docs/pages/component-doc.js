import { Box, Widget } from '../../../dist/index.js'
import {
  Badge,
  Breadcrumb,
  Card,
  designTokens,
  Page,
  PageHeader,
  PageSection,
  Paragraph,
  ProsePre,
  Table,
  ui,
} from '../../components/index.js'

export class ComponentDocsPage extends Widget {
  constructor(details) {
    super()
    this.details = details
  }

  render() {
    const { name, category, description, examples, api, notes, theme } = this.details
    return new Page([
      new Breadcrumb([
        {
          label: 'Components',
          href: '#/docs/components',
        },
        {
          label: name,
        },
      ]),
      new PageHeader(name, description, [
        new Badge(category, {
          color: 'primary',
        }),
      ]),
      ...examples.map(
        ({ title, description, create, imports }) =>
          new PageSection(
            title,
            [
              new Card(create()).class('min-w-0').style({
                padding: designTokens.space.large,
              }),
              new ProsePre(
                `${imports}\n\nconst example = ${create.toString().replace(/^ {6}/gm, '')}\n\nexample()`,
              ),
            ],
            description,
          ),
      ),
      new PageSection(
        'API',
        new Box(
          new Table(
            [
              'Argument or option',
              'Value',
              'Description',
            ],
            api,
          ),
        ).style({
          overflowX: 'auto',
        }),
      ),
      ...(notes
        ? [
            new PageSection('Behavior and accessibility', new Paragraph(notes)),
          ]
        : []),
      ...(theme
        ? [
            new PageSection('Theme', new ProsePre(theme), 'Shared recipe in components/theme.js.'),
          ]
        : []),
    ])
      .class([
        ui.tw.layout.page,
        ui.tw.layout.stack,
      ])
      .style({
        padding: '2.5rem 1.5rem 5rem',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0, 1fr)',
      })
  }
}

// The preview factory is evaluated for each page instance, never shared between routes.
export function componentPage(details) {
  return class extends ComponentDocsPage {
    constructor() {
      super(details)
    }
  }
}
