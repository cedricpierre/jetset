import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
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
              id: 'example-tab-overview',
              panelId: 'example-panel-overview',
            },
            {
              label: 'Activity',
              value: 'activity',
              id: 'example-tab-activity',
              panelId: 'example-panel-activity',
            },
            {
              label: 'Settings',
              value: 'settings',
              id: 'example-tab-settings',
              panelId: 'example-panel-settings',
              disabled: disableSettings,
            },
          ],
          active,
          undefined,
          options,
        ),
        ...['overview', 'activity', 'settings'].map((value) =>
          new Box(`Selected: ${value}`)
            .attr('id', `example-panel-${value}`)
            .attr('role', 'tabpanel')
            .attr('aria-labelledby', `example-tab-${value}`)
            .attr('hidden', () => (active.value === value ? null : ''))
            .attr('tabindex', 0)
            .class(UI.ui.tw.tabs.panel),
        ),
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
    'Compose each panel with Box and bind its hidden attribute. Default IDs are unique per group. Supply matching explicit tab and panel IDs when composing panels. Arrow keys follow the orientation, skip disabled tabs and wrap; Home and End select the first and last enabled tabs.',
  theme: 'ui.tw.tabs',
}
