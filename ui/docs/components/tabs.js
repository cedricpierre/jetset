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
              id: 'overview-tab',
              panelId: 'overview-panel',
            },
            {
              label: 'Activity',
              value: 'activity',
              id: 'activity-tab',
              panelId: 'activity-panel',
            },
            {
              label: 'Settings',
              value: 'settings',
              id: 'settings-tab',
              panelId: 'settings-panel',
              disabled: disableSettings,
            },
          ],
          active,
          undefined,
          options,
        ),
        new Box('Overview')
          .attr('id', 'overview-panel')
          .attr('role', 'tabpanel')
          .attr('aria-labelledby', 'overview-tab')
          .attr('hidden', () => active.value !== 'overview')
          .class(UI.ui.tw.tabs.panel),
        new Box('Activity')
          .attr('id', 'activity-panel')
          .attr('role', 'tabpanel')
          .attr('aria-labelledby', 'activity-tab')
          .attr('hidden', () => active.value !== 'activity')
          .class(UI.ui.tw.tabs.panel),
        new Box('Settings')
          .attr('id', 'settings-panel')
          .attr('role', 'tabpanel')
          .attr('aria-labelledby', 'settings-tab')
          .attr('hidden', () => active.value !== 'settings')
          .class(UI.ui.tw.tabs.panel),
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
    'Compose each panel with Box and bind its hidden attribute. Default IDs are instance-scoped; provide matching explicit IDs when composing panels. Click selection and tab ARIA wiring are provided; full arrow-key navigation is not implemented.',
  theme: 'ui.tw.tabs',
}
