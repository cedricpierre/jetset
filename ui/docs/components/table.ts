import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'Table(columns, rows)',
    'Show tabular data with column headers. Columns, rows and individual cells can be reactive.',
    {
      name: text('Ada Lovelace'),
      status: choice('Active', ['Active', 'Invited', 'Offline']),
    },
    ({ name, status }) =>
      new UI.Table(
        ['Name', 'Role', 'Status'],
        [
          [name, 'Engineering', status],
          ['Grace Hopper', 'Design', 'Active'],
          ['Alan Turing', 'Product', 'Invited'],
        ],
      ),
  ),
}
