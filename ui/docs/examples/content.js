import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define, flag, number, text } from './controls.js'

export const content = {
  ContentNavigation: define(
    'ContentNavigation(items, options)',
    'Display navigation actions for documentation.',
    {
      label: text('Getting started'),
    },
    ({ label }) =>
      new UI.ContentNavigation([
        {
          label,
        },
        {
          label: 'Reactivity',
        },
        {
          label: 'Components',
        },
      ]),
  ),
  ContentSearch: define(
    'ContentSearch(items, options)',
    'Render a list of documentation search actions.',
    {
      label: text('Getting started'),
    },
    ({ label }) =>
      new UI.ContentSearch([
        {
          label,
        },
        {
          label: 'Button',
        },
        {
          label: 'Input',
        },
      ]),
  ),
  ContentSearchButton: define(
    'ContentSearchButton(onClick)',
    'Trigger documentation search.',
    {},
    () => {
      const open = reactive(false)
      return new Box([
        new UI.ContentSearchButton(() => {
          open.value = !open.value
        }),
        () =>
          open.value
            ? new UI.ContentSearch([
                {
                  label: 'Components',
                },
              ])
            : null,
      ]).class('grid gap-3')
    },
  ),
  ContentSurround: define(
    'ContentSurround(previous, next)',
    'Link to previous and next documentation pages.',
    {
      previous: text('Previous guide'),
      next: text('Next guide'),
    },
    ({ previous, next }) =>
      new UI.ContentSurround(
        {
          label: previous,
          href: '#/docs/components',
        },
        {
          label: next,
          href: '#/docs/typography',
        },
      ),
  ),
  ContentToc: define(
    'ContentToc(items)',
    'A table of contents made from links.',
    {
      label: text('Usage'),
    },
    ({ label }) =>
      new UI.ContentToc([
        {
          label,
          href: '#/docs/components',
        },
        {
          label: 'Typography',
          href: '#/docs/typography',
        },
      ]),
  ),
  ProseBlockquote: define(
    'ProseBlockquote(content)',
    'Set quoted text apart from surrounding prose.',
    {
      content: text('Simplicity is the soul of efficiency.'),
    },
    ({ content }) => new UI.ProseBlockquote(content),
  ),
  ProseCode: define(
    'ProseCode(content)',
    'Render inline code as semantic code text.',
    {
      content: text('reactive(value)'),
    },
    ({ content }) => new UI.ProseCode(content),
  ),
  ProseDel: define(
    'ProseDel(content)',
    'Mark deleted text in prose.',
    {
      content: text('Deprecated example'),
    },
    ({ content }) => new UI.ProseDel(content),
  ),
  ProseElement: define(
    'ProseElement(content, tag, recipe?)',
    'A generic semantic prose primitive.',
    {
      content: text('Native prose content'),
      tag: choice('strong', ['strong', 'em', 'small', 'mark'], true),
    },
    ({ content, tag }) => new UI.ProseElement(content, tag),
  ),
  ProseEm: define(
    'ProseEm(content)',
    'Emphasize text.',
    {
      content: text('Emphasized content'),
    },
    ({ content }) => new UI.ProseEm(content),
  ),
  ProseH1: define(
    'ProseH1(content)',
    'A level-one prose heading.',
    {
      content: text('Page title'),
    },
    ({ content }) => new UI.ProseH1(content),
  ),
  ProseH2: define(
    'ProseH2(content)',
    'A level-two prose heading.',
    {
      content: text('Section title'),
    },
    ({ content }) => new UI.ProseH2(content),
  ),
  ProseH3: define(
    'ProseH3(content)',
    'A level-three prose heading.',
    {
      content: text('Subsection title'),
    },
    ({ content }) => new UI.ProseH3(content),
  ),
  ProseH4: define(
    'ProseH4(content)',
    'A level-four prose heading.',
    {
      content: text('Supporting title'),
    },
    ({ content }) => new UI.ProseH4(content),
  ),
  ProseH5: define(
    'ProseH5(content)',
    'A level-five prose heading.',
    {
      content: text('Detail title'),
    },
    ({ content }) => new UI.ProseH5(content),
  ),
  ProseH6: define(
    'ProseH6(content)',
    'A level-six prose heading.',
    {
      content: text('Detail heading'),
    },
    ({ content }) => new UI.ProseH6(content),
  ),
  ProseHeading: define(
    'ProseHeading(content, level?)',
    'Choose a semantically appropriate heading level.',
    {
      content: text('A clear heading'),
      level: number(2, [1, 2, 3, 4, 5, 6], true),
    },
    ({ content, level }) => new UI.ProseHeading(content, level),
  ),
  ProseHr: define(
    'ProseHr()',
    'Separate sections of prose with a horizontal rule.',
    {},
    () =>
      new Box([
        new UI.ProseParagraph('Before the rule'),
        new UI.ProseHr(),
        new UI.ProseParagraph('After the rule'),
      ]),
  ),
  ProseImage: define(
    'ProseImage(src, alt, { caption })',
    'Display an image and optional caption in prose.',
    {
      alt: text('Jetset brand artwork'),
      caption: text('Native UI, built with Jetset'),
    },
    ({ alt, caption }) =>
      new UI.ProseImage('./docs/jetset-mark.png', alt, {
        caption,
      }),
  ),
  ProseLink: define(
    'ProseLink(content, href)',
    'A link styled for inline prose.',
    {
      content: text('Component documentation'),
    },
    ({ content }) => new UI.ProseLink(content, '#/docs/components'),
  ),
  ProseList: define(
    'ProseList(items, { ordered })',
    'Render an ordered or unordered list.',
    {
      ordered: flag(false, true),
      item: text('Fine-grained reactivity'),
    },
    ({ ordered, item }) =>
      new UI.ProseList(['Native DOM', item, 'Composable widgets'], {
        ordered,
      }),
  ),
  ProseMark: define(
    'ProseMark(content)',
    'Highlight a relevant passage.',
    {
      content: text('Important passage'),
    },
    ({ content }) => new UI.ProseMark(content),
  ),
  ProseParagraph: define(
    'ProseParagraph(content)',
    'Render a paragraph with shared prose styling.',
    {
      content: text('Readable typography supports a clear hierarchy.'),
    },
    ({ content }) => new UI.ProseParagraph(content),
  ),
  ProsePre: define(
    'ProsePre(content)',
    'Display preformatted content with whitespace preserved.',
    {
      content: text('const count = reactive(0)'),
    },
    ({ content }) => new UI.ProsePre(content),
  ),
  ProseSmall: define(
    'ProseSmall(content)',
    'Render fine print or supplementary text.',
    {
      content: text('Additional terms may apply.'),
    },
    ({ content }) => new UI.ProseSmall(content),
  ),
  ProseStrong: define(
    'ProseStrong(content)',
    'Mark text with strong importance.',
    {
      content: text('Important information'),
    },
    ({ content }) => new UI.ProseStrong(content),
  ),
  ProseTable: define(
    'ProseTable(columns, rows)',
    'Present a table inside prose content.',
    {
      value: text('Fine-grained'),
    },
    ({ value }) =>
      new UI.ProseTable(
        ['Feature', 'Jetset'],
        [
          ['Reactivity', value],
          ['Rendering', 'Native DOM'],
        ],
      ),
  ),
}
