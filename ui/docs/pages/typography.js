import {
  Card,
  Page,
  PageHeader,
  PageSection,
  ProseBlockquote,
  ProseCode,
  ProseH1,
  ProseH2,
  ProseList,
  ProseParagraph,
  ProsePre,
  ui,
} from '../../components/index.js'

export class TypographyDocsPage extends Page {
  constructor() {
    super([
      new PageHeader(
        'Typography',
        'A small set of semantic components for readable interface and documentation content.',
      ),
      new PageSection(
        'Headings and prose',
        new Card([
          new ProseH1('A clear page title'),
          new ProseH2('A supporting section'),
          new ProseParagraph(
            'Typography components use the same token configuration as the rest of the Jetset UI library.',
          ),
          new ProseBlockquote('Good hierarchy makes complex interfaces easier to scan.'),
          new ProseList([
            'Semantic HTML output',
            'Consistent type scale',
            'Theme-aware colors',
          ]),
        ]).class(ui.tw.layout.stack),
      ),
      new PageSection(
        'Code',
        new ProsePre(
          "import { ProseCode } from './components/index.js'\n\nnew ProseCode('designTokens.color.primary')",
        ),
      ),
      new ProseCode('Inline code is also rendered with the shared code token.'),
    ])
    this.class([
      ui.tw.layout.page,
      ui.tw.layout.stack,
    ]).style({
      padding: '2.5rem 1.5rem 5rem',
      minWidth: '0',
      gridTemplateColumns: 'minmax(0, 1fr)',
    })
  }
}
