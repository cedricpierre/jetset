import { Box, Button } from '../../dist/index.js'
import { ui } from './theme.js'

export class Tree extends Box {
  constructor(items, { onSelect } = {}) {
    super(
      items.map((item) =>
        new Button(item.label)
          .attr('aria-label', item.label)
          .class(ui.tw.navigation.item)
          .on('click', () => onSelect?.(item)),
      ),
      'ul',
    )
    this.attr('role', 'tree')
    this.class(ui.tw.tree)
  }
}
