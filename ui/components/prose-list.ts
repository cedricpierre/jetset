import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseList extends Box {
  constructor(items: readonly Content[], { ordered = false } = {}) {
    super(
      items.map((item) => new Box(item, 'li')),
      ordered ? 'ol' : 'ul',
    )
    this.class(ui.tw.typography.list)
  }
}
