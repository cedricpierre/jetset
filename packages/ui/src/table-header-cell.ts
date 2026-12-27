import { type Content, Widget } from '../../dom/src/index'

export class TableHeaderCell extends Widget<HTMLTableCellElement> {
  constructor(content: Content = []) {
    super(content, 'th')
  }
}
