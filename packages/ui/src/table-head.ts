import { type Value, Widget } from '../../dom/src/index'
import type { TableRow } from './table-row'

export class TableHead extends Widget<HTMLTableSectionElement> {
  constructor(rows: Value<TableRow | readonly TableRow[]> = []) {
    super(rows, 'thead')
  }
}
