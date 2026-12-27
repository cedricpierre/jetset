import { Widget } from '../../dom/src/index'

export class TableColumn extends Widget<HTMLTableColElement> {
  // The DOM uses the same element type for <col> and <colgroup>.
  declare private readonly column: never

  constructor() {
    super([], 'col')
  }
}
