import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define, keys, text } from './controls.js'

export const dashboard = {
  DashboardGroup: define(
    'DashboardGroup(content)',
    'Lay out dashboard navigation and main content.',
    {
      title: text('Overview'),
    },
    ({ title }) =>
      new UI.DashboardGroup([
        new UI.DashboardSidebar('Navigation'),
        new UI.DashboardPanel(new UI.Heading(title, 3)),
      ]).style({
        minHeight: '0',
      }),
  ),
  DashboardNavbar: define(
    'DashboardNavbar(content)',
    'Display the primary dashboard navigation bar.',
    {
      title: text('Workspace'),
    },
    ({ title }) => new UI.DashboardNavbar([new UI.Heading(title, 3), new UI.Badge('Pro')]),
  ),
  DashboardPanel: define(
    'DashboardPanel(content, { label })',
    'Contain a dashboard panel.',
    {
      label: text('Revenue'),
      amount: text('$48,290'),
    },
    ({ label, amount }) =>
      new UI.DashboardPanel(
        new Box([new UI.Paragraph(label), new UI.Heading(amount, 2), new UI.Progress(72)]).class(
          'grid gap-3 p-4',
        ),
        {
          label,
        },
      ),
  ),
  DashboardResizeHandle: define(
    'DashboardResizeHandle()',
    'A visual and focusable divider between dashboard panels.',
    {},
    () =>
      new Box([
        new UI.Card('First panel'),
        new UI.DashboardResizeHandle(),
        new UI.Card('Second panel'),
      ]).class('flex items-stretch gap-2'),
    'The handle currently provides a divider, not actual drag-to-resize behavior.',
  ),
  DashboardSearch: define(
    'DashboardSearch(value?)',
    'Render a dashboard search field.',
    {
      value: text(''),
    },
    ({ value }) => new UI.DashboardSearch(value),
  ),
  DashboardSearchButton: define(
    'DashboardSearchButton(onClick)',
    'Trigger a dashboard search action.',
    {},
    () => {
      const clicked = reactive(false)
      return new Box([
        new UI.DashboardSearchButton(() => {
          clicked.value = !clicked.value
        }),
        () => (clicked.value ? new UI.DashboardSearch() : null),
      ]).class('grid gap-3')
    },
  ),
  DashboardSidebar: define(
    'DashboardSidebar(content, options)',
    'A dashboard-specific sidebar.',
    {
      width: keys(UI.ui.tw.sidebar.sizes, '16rem'),
      content: text('Projects'),
    },
    ({ content, ...options }) =>
      new UI.DashboardSidebar(
        [
          new UI.Heading(content, 3),
          new UI.Button('Overview', {
            variant: 'ghost',
          }),
        ],
        options,
      ),
  ),
  DashboardSidebarCollapse: define(
    'DashboardSidebarCollapse(onClick)',
    'Trigger a sidebar collapse callback.',
    {},
    () => {
      const collapsed = reactive(false)
      return new Box([
        new UI.DashboardSidebarCollapse((value) => {
          collapsed.value = value
        }),
        new UI.Paragraph(() => (collapsed.value ? 'Collapsed' : 'Expanded')),
      ]).class('grid gap-3')
    },
  ),
  DashboardSidebarToggle: define(
    'DashboardSidebarToggle(onClick)',
    'A toggle action intended to open or close a sidebar.',
    {},
    () => {
      const visible = reactive(false)
      return new Box([
        new UI.DashboardSidebarToggle((value) => {
          visible.value = value
        }),
        () => (visible.value ? new UI.Sidebar('Navigation') : null),
      ]).class('grid gap-3')
    },
  ),
  DashboardToolbar: define(
    'DashboardToolbar(content)',
    'Arrange dashboard actions in a toolbar.',
    {
      label: text('New project'),
    },
    ({ label }) =>
      new UI.DashboardToolbar([
        new UI.Input('filter', '', {
          placeholder: 'Filter projects',
        }),
        new UI.Button(label, {
          icon: 'plus',
        }),
      ]),
  ),
}
