import * as UI from '../../components/index.js'
import { choice, define, flag, text } from '../playground-controls.js'

export default {
  playground: define(
    'Link(content, href, { external })',
    'Render a semantic link.',
    {
      content: text('Browse components'),
      href: choice('#/docs/components', [
        '#/docs/components',
        '#/docs/typography',
        'https://highlightjs.org/',
      ]),
      external: flag(false, true),
    },
    ({ content, href, external }) =>
      new UI.Link(content, href, {
        external,
      }),
  ),
}
