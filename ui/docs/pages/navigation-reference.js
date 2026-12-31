import { Box, reactive } from '../../../dist/index.js'
import { Breadcrumb, Pagination, Tabs } from '../../components/index.js'
import { componentPage } from './component-doc.js'

export const TabsDocsPage = componentPage({
  name: 'Tabs',
  category: 'Navigation',
  description: 'Selection controls with separately composed content panels.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { Tabs } from './components/index.js'",
      create: () => {
        const active = reactive('overview')
        return new Box([
          new Tabs(
            [
              {
                label: 'Overview',
                value: 'overview',
                id: 'demo-overview',
                panelId: 'demo-panel-a',
              },
              {
                label: 'Activity',
                value: 'activity',
                id: 'demo-activity',
                panelId: 'demo-panel-b',
              },
            ],
            active,
            undefined,
            {
              variant: 'underline',
            },
          ),
          Tabs.panel('Project overview', {
            id: 'demo-panel-a',
            labelledBy: 'demo-overview',
            hidden: () => active.value !== 'overview',
          }),
          Tabs.panel('Recent activity', {
            id: 'demo-panel-b',
            labelledBy: 'demo-activity',
            hidden: () => active.value !== 'activity',
          }),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'items',
      'object[]',
      'label, value, optional id, panelId and disabled.',
    ],
    [
      'active',
      'string | reactive value | getter',
      'Initial or controlled selection.',
    ],
    [
      'onSelect',
      '(value) => void',
      'Reports a selected value.',
    ],
    [
      'variant',
      'pill | link | underline',
      'Tab appearance.',
    ],
    [
      'orientation',
      'horizontal | vertical',
      'Layout direction.',
    ],
    [
      'label / disabled',
      'string / array',
      'Tablist label and disabled values.',
    ],
    [
      'Tabs.panel(content, options)',
      'id, labelledBy, hidden',
      'Compose a panel and bind its visibility.',
    ],
  ],
  notes:
    'Use unique tab and panel IDs for each instance. Click selection and tab ARIA wiring are provided; full arrow-key navigation is not implemented.',
  theme: 'ui.tw.tabs',
})

export const PaginationDocsPage = componentPage({
  name: 'Pagination',
  category: 'Navigation',
  description: 'Navigate a bounded set of page numbers.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { Pagination } from './components/index.js'",
      create: () => {
        const page = reactive(5)
        return new Box([
          new Pagination(page, 20, (next) => {
            page.value = next
          }),
          new Box(() => `Page ${page.value} of 20`, 'p'),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'page',
      'number | reactive value | getter',
      'Current page, clamped for display.',
    ],
    [
      'total',
      'number | reactive value | getter',
      'Total page count, not item count.',
    ],
    [
      'onSelect',
      '(page: number) => void',
      'Caller updates page or navigates.',
    ],
    [
      'siblingCount',
      'number (1)',
      'Nearby page numbers.',
    ],
    [
      'showEdges / disabled',
      'boolean',
      'Show previous/next controls or disable controls.',
    ],
    [
      'label',
      'string',
      'Accessible navigation label.',
    ],
  ],
  notes:
    'Pagination does not change application state automatically. Update your reference in onSelect or navigate through your router.',
  theme: 'ui.tw.pagination',
})

export const BreadcrumbDocsPage = componentPage({
  name: 'Breadcrumb',
  category: 'Navigation',
  description: 'Show the current position in a hierarchy.',
  examples: [
    {
      title: 'Usage',
      imports: "import { Breadcrumb } from './components/index.js'",
      create: () => {
        return new Breadcrumb(
          [
            {
              label: 'Components',
              href: '#/docs/components',
            },
            {
              label: 'Breadcrumb',
            },
          ],
          {
            separator: '›',
          },
        )
      },
    },
  ],
  api: [
    [
      'items',
      'object[]',
      'Label and optional href for each segment.',
    ],
    [
      'label',
      'string (Breadcrumb)',
      'Navigation landmark name.',
    ],
    [
      'separator',
      'string (/)',
      'Text separator.',
    ],
    [
      'separatorIcon',
      'Widget',
      'Optional separator content.',
    ],
  ],
  notes:
    'The final item represents the current page and is not rendered as a link. Earlier items with href use native anchors.',
  theme: 'ui.tw.breadcrumb',
})
