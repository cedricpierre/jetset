import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { ui } from '../../components/theme.js'
import { choice, define, flag, keys, number, orientation, text } from './controls.js'

export const navigation = {
  Breadcrumb: define(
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
  CommandPalette: define(
    'CommandPalette(commands, { onSelect })',
    'Present a list of command actions and a search field.',
    {
      selected: text(''),
    },
    ({ selected }) =>
      new Box([
        new UI.CommandPalette(
          [
            {
              label: 'Open settings',
            },
            {
              label: 'Create project',
            },
            {
              label: 'Find file',
            },
          ],
          {
            onSelect: (item) => {
              selected.value = item.label
            },
          },
        ),
        new UI.Paragraph(() => selected.value || 'Select a command'),
      ]).class('grid gap-3'),
    'The search field is presentational; filtering and keyboard command orchestration are not implemented.',
  ),
  FooterColumns: define(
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
  Link: define(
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
  NavigationMenu: define(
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
  Pagination: define(
    'Pagination(page, total, onSelect, { siblingCount, showEdges, disabled, label })',
    'Navigate pages with previous, next and numbered buttons.',
    {
      page: number(
        3,
        Array.from(
          {
            length: 20,
          },
          (_, i) => i + 1,
        ),
      ),
      total: number(10, [5, 10, 20]),
      siblingCount: number(1, [0, 1, 2]),
      showEdges: flag(true),
      disabled: flag(),
    },
    ({ page, total, ...options }) =>
      new UI.Pagination(
        page,
        total,
        (value) => {
          page.value = value
        },
        options,
      ),
  ),
  Stepper: define(
    'Stepper(steps, active?, { orientation, label })',
    'Highlight the current step in a process.',
    {
      active: number(1, [0, 1, 2]),
      orientation: orientation(),
    },
    ({ active, ...options }) => new UI.Stepper(['Account', 'Profile', 'Finish'], active, options),
  ),
  Tabs: define(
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
}
