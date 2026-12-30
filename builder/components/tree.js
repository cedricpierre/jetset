import { Box, Button } from '../../dist/index.js'
import { ui } from './theme.js'

export class Tree extends Box {
  constructor(items, { onSelect } = {}) {
    super(
      items.map((item) =>
        new Button(item.label)
          .attr('aria-label', item.label)
          .style(ui.navigation.item)
          .on('click', () => onSelect?.(item)),
      ),
      'ul',
    )
    this.attr('role', 'tree')
    this.style({
      display: 'grid',
      gap: '0.2rem',
      margin: 0,
      padding: 0,
      listStyle: 'none',
    })
  }
}
