import type { Repeater } from '../../core/src/index.js'
import { type Value, Widget } from '../../dom/src/index'
import type { TableColumn } from './table-column'

export class TableColumnGroup extends Widget<HTMLTableColElement> {
  // This group can go directly in a table; its columns cannot.
  declare private readonly columnGroup: never

  constructor(
    columns: Value<
      | TableColumn
      | readonly TableColumn[]
      | Repeater<TableColumn | readonly TableColumn[]>
      | undefined
    > = [],
  ) {
    super(columns, 'colgroup')
  }
}
