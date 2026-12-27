import type { Mapped } from '../../core/src/index.js'
import { type Value, Widget } from '../../dom/src/index'
import type { TableRow } from './table-row'

export class TableFoot extends Widget<HTMLTableSectionElement> {
  constructor(
    rows: Value<
      TableRow | readonly TableRow[] | Mapped<TableRow | readonly TableRow[]> | undefined
    > = [],
  ) {
    super(rows, 'tfoot')
  }
}
