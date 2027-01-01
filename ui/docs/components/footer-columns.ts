import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'FooterColumns(columns)',
    'Organize footer links into labeled columns.',
    {
      title: text('Product'),
    },
    ({ title }) =>
      new UI.FooterColumns([
        {
          title,
          links: [
            {
              label: 'Components',
              href: '#/docs/components',
            },
          ],
        },
        {
          title: 'Resources',
          links: [
            {
              label: 'Typography',
              href: '#/docs/typography',
            },
          ],
        },
      ]),
  ),
}
