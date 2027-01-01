import { Box, type Content, reactive, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class Table extends Box {
  constructor(columns: Value<readonly Content[]>, rows: Value<readonly (readonly Content[])[]>) {
    super(
      [
        new Box(
          new Box(
            () =>
              toValue(columns).map((column) =>
                new Box(column, 'th').attr('scope', 'col').class(ui.tw.table.headerCell),
              ),
            'tr',
          ),
          'thead',
        ).class(ui.tw.table.head),
        new Box(
          reactive(() => toValue(rows)).map((row, index) =>
            new Box(
              // Keep each row and its cells mounted when the row moves.
              () =>
                row.map((cell) =>
                  new Box(cell, 'td').class([
                    ui.tw.table.cell,
                    () => (index.value === toValue(rows).length - 1 ? ui.tw.table.lastCell : ''),
                  ]),
                ),
              'tr',
            ).class([
              () => (index.value % 2 === 0 ? ui.tw.table.row : ui.tw.table.alternateRow),
              'transition-colors hover:bg-raised',
            ]),
          ),
          'tbody',
        ),
      ],
      'table',
    )
    this.class(ui.tw.table.base)
  }
}
