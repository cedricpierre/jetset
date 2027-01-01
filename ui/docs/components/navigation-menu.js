import * as UI from '../../components/index.js'
import { choice, define, flag, orientation } from '../playground-controls.js'

export default {
  playground: define(
    'NavigationMenu(items?, { label, orientation, active, onNavigate })',
    'Arrange navigation links with an active state.',
    {
      orientation: orientation(),
      active: choice('#/docs/components', ['#/docs/components', '#/docs/typography']),
      disabled: flag(),
    },
    ({ disabled, ...options }) =>
      new UI.NavigationMenu(
        [
          {
            label: 'Components',
            href: '#/docs/components',
          },
          {
            label: 'Typography',
            href: '#/docs/typography',
            disabled,
          },
        ],
        options,
      ),
  ),
}
