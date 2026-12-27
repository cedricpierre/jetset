import type { Repeater } from '../../core/src/index.js'
import { type Value, Widget } from '../../dom/src/index'
import type { TableBody } from './table-body'
import type { TableCaption } from './table-caption'
import type { TableColumnGroup } from './table-column-group'
import type { TableFoot } from './table-foot'
import type { TableHead } from './table-head'

type TableChild = TableCaption | TableColumnGroup | TableHead | TableBody | TableFoot

export class Table extends Widget<HTMLTableElement> {
  constructor(
    children: Value<
      TableChild | readonly TableChild[] | Repeater<TableChild | readonly TableChild[]> | undefined
    > = [],
  ) {
    super(children, 'table')
  }
}
