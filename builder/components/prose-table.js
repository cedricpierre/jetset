import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseTable extends Box {
  constructor(columns, rows) {
    super(
      [
        new Box(
          new Box(
            columns.map((value) => new Box(value, 'th').style(ui.table.cell)),
            'tr',
          ),
          'thead',
        ),
        new Box(
          rows.map(
            (row) =>
              new Box(
                row.map((value) => new Box(value, 'td').style(ui.table.cell)),
                'tr',
              ),
          ),
          'tbody',
        ),
      ],
      'table',
    )
    this.style(ui.table.base)
  }
}
