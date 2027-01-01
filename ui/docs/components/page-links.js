import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageLinks(items)',
    'List related page links.',
    {
      label: text('Component reference'),
    },
    ({ label }) =>
      new UI.PageLinks([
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
}
