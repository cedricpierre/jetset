import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class Table extends Box {
  constructor(columns, rows) {
    super(
      [
        new Box(
          new Box(
            columns.map((column) => new Box(column, 'th')),
            'tr',
          ),
          'thead',
        ),
        new Box(
          rows.map(
            (row) =>
              new Box(
                row.map((cell) => new Box(cell, 'td')),
                'tr',
              ),
          ),
          'tbody',
        ),
      ],
      'table',
    )
    this.style({
      width: '100%',
      borderCollapse: 'collapse',
      color: designTokens.color.text,
    })
  }
}
