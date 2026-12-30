import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseTable extends Box {
  constructor(columns, rows) {
    super(
      [
        new Box(
          new Box(
            columns.map((value) => new Box(value, 'th').class(ui.tw.table.cell)),
            'tr',
          ),
          'thead',
        ),
        new Box(
          rows.map(
            (row) =>
              new Box(
                row.map((value) => new Box(value, 'td').class(ui.tw.table.cell)),
                'tr',
              ),
          ),
          'tbody',
        ),
      ],
      'table',
    )
    this.class(ui.tw.table.base)
  }
}
