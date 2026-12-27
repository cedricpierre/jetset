import type { Mapped } from '../../core/src/index.js'
import { type Value, Widget } from '../../dom/src/index'
import type { TableCell } from './table-cell'
import type { TableHeaderCell } from './table-header-cell'

type Cell = TableCell | TableHeaderCell

export class TableRow extends Widget<HTMLTableRowElement> {
  constructor(
    cells: Value<Cell | readonly Cell[] | Mapped<Cell | readonly Cell[]> | undefined> = [],
  ) {
    super(cells, 'tr')
  }
}
