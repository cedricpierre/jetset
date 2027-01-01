import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class Table extends Box {
  constructor(columns: readonly Content[], rows: readonly (readonly Content[])[]) {
    super(
      [
        new Box(
          new Box(
            columns.map((column) =>
              new Box(column, 'th').attr('scope', 'col').class(ui.tw.table.headerCell),
            ),
            'tr',
          ),
          'thead',
        ).class(ui.tw.table.head),
        new Box(
          rows.map((row, rowIndex) => {
            const isLastRow = rowIndex === rows.length - 1
            const tableRow = new Box(
              row.map((cell) =>
                new Box(cell, 'td').class([
                  ui.tw.table.cell,
                  isLastRow ? ui.tw.table.lastCell : '',
                ]),
              ),
              'tr',
            ).class([
              rowIndex % 2 === 0 ? ui.tw.table.row : ui.tw.table.alternateRow,
              'transition-colors hover:bg-raised',
            ])

            return tableRow
          }),
          'tbody',
        ),
      ],
      'table',
    )
    this.class(ui.tw.table.base)
  }
}
