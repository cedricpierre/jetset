import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Breadcrumb(items?, { label, separator, separatorIcon })',
    'Show the hierarchy of the current location.',
    {
      separator: choice('/', ['/', '›', '→']),
      current: text('Settings'),
    },
    ({ separator, current }) =>
      new UI.Breadcrumb(
        [
          {
            label: 'Home',
            href: '#/docs/components',
          },
          {
            label: 'Workspace',
            href: '#/docs/components',
          },
          {
            label: current,
          },
        ],
        {
          separator,
        },
      ),
  ),
  api: [
    ['items', 'object[]', 'Label and optional href for each segment.'],
    ['label', 'string (Breadcrumb)', 'Navigation landmark name.'],
    ['separator', 'string (/)', 'Text separator.'],
    ['separatorIcon', 'Widget', 'Optional separator content.'],
  ],
  notes:
    'The final item represents the current page and is not rendered as a link. Earlier items with href use native anchors.',
  theme: 'ui.tw.breadcrumb',
}
