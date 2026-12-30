import { Box, Button, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Tabs extends Box {
  constructor(items, active, onSelect) {
    const selection = reactive(active)
    super(
      items.map((item) =>
        new Button(item.label)
          .attr('role', 'tab')
          .attr('aria-selected', () => String(item.value === selection.value))
          .style({
            ...ui.navigation.item,
            backgroundColor: () =>
              item.value === selection.value ? ui.navigation.active.backgroundColor : 'transparent',
            borderColor: () =>
              item.value === selection.value ? ui.navigation.active.borderColor : 'transparent',
            color: () =>
              item.value === selection.value
                ? ui.navigation.active.color
                : ui.navigation.item.color,
          })
          .on('click', () => {
            selection.value = item.value
            onSelect?.(item.value)
          }),
      ),
      'div',
    )
    this.attr('role', 'tablist')
    this.style(ui.navigation.menu)
  }
}
