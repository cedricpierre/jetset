import * as UI from '../../components/index.js'
import { define, flag, number } from '../playground-controls.js'

export default {
  playground: define(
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
  api: [
    ['page', 'number | reactive value | getter', 'Current page, clamped for display.'],
    ['total', 'number | reactive value | getter', 'Total page count, not item count.'],
    ['onSelect', '(page: number) => void', 'Caller updates page or navigates.'],
    ['siblingCount', 'number (1)', 'Nearby page numbers.'],
    ['showEdges / disabled', 'boolean', 'Show previous/next controls or disable controls.'],
    ['label', 'string', 'Accessible navigation label.'],
  ],
  notes:
    'Pagination does not change application state automatically. Update your reference in onSelect or navigate through your router.',
  theme: 'ui.tw.pagination',
}
