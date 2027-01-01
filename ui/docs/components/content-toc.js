import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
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
}
