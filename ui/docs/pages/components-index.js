import { Box } from '../../../dist/index.js'
import {
  Badge,
  Card,
  designTokens,
  Link,
  Page,
  PageGrid,
  PageHeader,
  PageSection,
  Paragraph,
  ui,
} from '../../components/index.js'
import { groups } from '../catalog.js'
import { componentPages, componentPath } from '../component-pages.js'

export class ComponentsIndexPage extends Page {
  constructor() {
    super([
      new PageHeader(
        'Components',
        'Explore the Jetset UI inventory. Available reference pages include working previews, JavaScript examples and constructor options.',
        [
          new Badge(`${Object.keys(componentPages).length} documented components`, {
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
                  Object.hasOwn(componentPages, name)
                    ? new Link(name, `#${componentPath(name)}`).class('font-semibold')
                    : new Box(name, 'strong').class(ui.tw.text.heading),
                  new Paragraph(
                    Object.hasOwn(componentPages, name)
                      ? 'Component reference'
                      : 'Reference pending',
                  ),
                ]).style({
                  padding: designTokens.space.medium,
                }),
              ),
            ),
            group.description,
          ),
      ),
    ])
    this.class([
      ui.tw.layout.page,
      ui.tw.layout.stack,
    ]).style({
      padding: '3rem 1.5rem 5rem',
      minWidth: '0',
      gridTemplateColumns: 'minmax(0, 1fr)',
    })
  }
}
