import { type Content, Widget } from '../../dom/src/index.js'
import type { NativeContent } from './native-content.js'

export class TableCaption extends Widget<HTMLTableCaptionElement> {
  constructor(content: Content = []) {
    super(content, 'caption')
  }
}

export class TableCell extends Widget<HTMLTableCellElement> {
  constructor(content: Content = [], tag: 'td' | 'th' = 'td') {
    super(content, tag)
  }
}

export class TableHeaderCell extends TableCell {
  constructor(content: Content = []) {
    super(content, 'th')
  }
}

export class TableRow extends Widget<HTMLTableRowElement> {
  constructor(content: NativeContent<TableCell> = []) {
    super(content, 'tr')
  }
}

export class TableHead extends Widget<HTMLTableSectionElement> {
  constructor(content: NativeContent<TableRow> = []) {
    super(content, 'thead')
  }
}

export class TableBody extends Widget<HTMLTableSectionElement> {
  constructor(content: NativeContent<TableRow> = []) {
    super(content, 'tbody')
  }
}

export class TableFoot extends Widget<HTMLTableSectionElement> {
  constructor(content: NativeContent<TableRow> = []) {
    super(content, 'tfoot')
  }
}

export class TableColumn extends Widget<HTMLTableColElement> {
  constructor() {
    super([], 'col')
  }
}

export class TableColumnGroup extends Widget<HTMLTableColElement> {
  constructor(content: NativeContent<TableColumn> = []) {
    super(content, 'colgroup')
  }
}

export class Table extends Widget<HTMLTableElement> {
  constructor(
    content: NativeContent<
      TableCaption | TableColumnGroup | TableHead | TableBody | TableFoot | TableRow
    > = [],
  ) {
    super(content, 'table')
  }
}
