import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageAnchors(items)',
    'Link to relevant sections of a page.',
    {
      label: text('Overview'),
    },
    ({ label }) =>
      new UI.PageAnchors([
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
