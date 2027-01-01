import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { ui } from '../../components/theme.js'
import { choice, define, flag, keys, orientation } from '../playground-controls.js'

export default {
  playground: define(
    'Tabs(items, active, onSelect, { variant, orientation, label, disabled })',
    'Switch between related sections.',
    {
      active: choice('overview', ['overview', 'activity', 'settings']),
      variant: keys(UI.ui.tw.tabs.variants, 'pill'),
      orientation: orientation(),
      disableSettings: flag(),
    },
    ({ active, disableSettings, ...options }) =>
      new Box([
        new UI.Tabs(
          [
            {
              label: 'Overview',
              value: 'overview',
            },
            {
              label: 'Activity',
              value: 'activity',
            },
            {
              label: 'Settings',
              value: 'settings',
              disabled: disableSettings,
            },
          ],
          active,
          undefined,
          options,
        ),
        new Box(() => `Selected: ${active.value}`)
          .attr('id', 'jetset-tab-panel-1')
          .attr('role', 'tabpanel')
          .attr('aria-labelledby', 'jetset-tab-1')
          .class(ui.tw.tabs.panel),
      ]).class('grid gap-3'),
  ),
  api: [
    ['items', 'object[]', 'label, value, optional id, panelId and disabled.'],
    ['active', 'string | reactive value | getter', 'Initial or controlled selection.'],
    ['onSelect', '(value) => void', 'Reports a selected value.'],
    ['variant', 'pill | link | underline', 'Tab appearance.'],
    ['orientation', 'horizontal | vertical', 'Layout direction.'],
    ['label / disabled', 'string / array', 'Tablist label and disabled values.'],
  ],
  notes:
    'Compose each panel with Box and bind its hidden attribute. Use unique tab and panel IDs for each instance. Click selection and tab ARIA wiring are provided; full arrow-key navigation is not implemented.',
  theme: 'ui.tw.tabs',
}
