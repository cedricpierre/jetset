import { type Content, Widget } from '../../dom/src/index'

export class TableCell extends Widget<HTMLTableCellElement> {
  constructor(content: Content = []) {
    super(content, 'td')
  }
}
