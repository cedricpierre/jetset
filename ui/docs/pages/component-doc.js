import { Widget } from '../../../dist/index.js'
import {
  Badge,
  Breadcrumb,
  Card,
  designTokens,
  Page,
  PageHeader,
  PageSection,
  ProsePre,
  Table,
  ui,
} from '../../components/index.js'

export class ComponentDocsPage extends Widget {
  constructor({ name, category, description, preview, source, api }) {
    super()
    this.details = {
      name,
      category,
      description,
      preview,
      source,
      api,
    }
  }

  render() {
    const { name, category, description, preview, source, api } = this.details
    return new Page([
      new Breadcrumb([
        {
          label: 'Components',
          href: '#/docs/components',
        },
        {
          label: category,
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
      new PageSection(
        'Preview',
        new Card(preview).style({
          padding: designTokens.space.large,
        }),
        'This example uses the same component class exported by Jetset UI.',
      ),
      new PageSection(
        'Usage',
        new ProsePre(source),
        'Import the component from the Jetset UI component entry point and configure it with JavaScript options.',
      ),
      new PageSection(
        'API',
        new Table(
          [
            'Option',
            'Value',
            'Description',
          ],
          api,
        ),
      ),
    ])
      .class([
        ui.tw.layout.page,
        ui.tw.layout.stack,
      ])
      .style({
        padding: '2.5rem 1.5rem 5rem',
      })
  }
}
