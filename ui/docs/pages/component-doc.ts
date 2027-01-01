import { Box, type Content, Widget } from '../../../dist/index.js'
import { Table } from '../../components/index.js'
import { CodeBlock } from '../code-block.js'
import { supplementarySource } from '../example-source.js'
import type { ExampleSources } from '../example-sources.js'
import type { PlaygroundDefinition } from '../playground-controls.js'
import { Playground } from '../playground.js'

export interface ComponentDetails {
  name: string
  category: string
  description: string
  playground: PlaygroundDefinition
  sources: ExampleSources
  examples?: readonly { title: string; description?: string; create(): Content; imports: string }[]
  api?: readonly (readonly string[])[]
  notes?: string
  theme?: string
}

function section(title: string, content: Content, description?: string) {
  return new Box(
    [
      new Box(title, 'h2'),
      description ? new Box(description, 'p').class('docs-muted') : null,
      content,
    ],
    'section',
  ).class('docs-section')
}

export class ComponentDocsPage extends Widget {
  readonly details: ComponentDetails

  constructor(details: ComponentDetails) {
    super()
    this.details = details
  }

  override render() {
    const {
      name,
      category,
      description,
      examples = [],
      api,
      notes,
      theme,
      playground,
      sources,
    } = this.details
    return new Box(
      [
        new Box(
          [
            new Box('Components', 'a').attr('href', '#/docs/components'),
            new Box('/', 'span').attr('aria-hidden', 'true'),
            new Box(category, 'span'),
          ],
          'nav',
        )
          .attr('aria-label', 'Breadcrumb')
          .class('docs-breadcrumb'),
        new Box([new Box(name, 'h1'), new Box(description, 'p')], 'header').class(
          'docs-page-heading',
        ),
        section('Usage', new Playground(playground, sources.playground)),
        ...examples.map(({ title, description, create, imports }, index) =>
          section(
            title,
            new Box([
              new Box(create()).class('docs-preview docs-supplementary'),
              new CodeBlock(supplementarySource(sources.supplementary[index] ?? '', imports)),
            ]).class('docs-playground'),
            description,
          ),
        ),
        section(
          'API',
          new Box([
            new CodeBlock(`new ${playground.signature}`, {
              language: 'Constructor',
            }),
            api
              ? new Box(new Table(['Argument or option', 'Value', 'Description'], api)).class(
                  'docs-table-scroll',
                )
              : null,
            new Box(
              'The preview shows example values rather than constructor defaults. See the signature and source for supported arguments.',
              'p',
            ).class('docs-muted'),
            new Box('Source on GitHub', 'a')
              .attr('href', 'https://github.com/cedricpierre/jetset/tree/main/ui/components')
              .attr('target', '_blank')
              .attr('rel', 'noreferrer')
              .class('docs-source-link'),
          ]).class('docs-api'),
        ),
        playground.notes || notes
          ? section(
              'Behavior and accessibility',
              new Box([
                playground.notes ? new Box(playground.notes, 'p') : null,
                notes && notes !== playground.notes ? new Box(notes, 'p') : null,
              ]).class('docs-muted'),
            )
          : null,
        theme
          ? section('Theme', new CodeBlock(theme), 'Shared recipe in components/theme.ts.')
          : null,
      ],
      'article',
    ).class('docs-article')
  }
}

export function componentPage(details: ComponentDetails) {
  return class extends ComponentDocsPage {
    constructor() {
      super(details)
    }
  }
}
