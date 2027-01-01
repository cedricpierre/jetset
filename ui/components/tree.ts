import { Box, Button, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class Tree<T extends { label: Value<string> }> extends Box {
  constructor(items: readonly T[], { onSelect }: { onSelect?: (item: T) => void } = {}) {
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
