import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseList extends Box {
  constructor(items, { ordered = false } = {}) {
    super(
      items.map((item) => new Box(item, 'li')),
      ordered ? 'ol' : 'ul',
    )
    this.class(ui.tw.typography.list)
  }
}
