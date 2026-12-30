import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class NavigationMenu extends Box {
  constructor(
    items = [],
    { label = 'Main navigation', orientation = 'horizontal', active, onNavigate } = {},
  ) {
    super(
      items.map((item) =>
        new Box(item.label, 'a')
          .attr('href', item.href)
          .attr('aria-current', item.active || item.href === active ? 'page' : null)
          .attr('aria-disabled', item.disabled ? 'true' : null)
          .class([
            ui.tw.navigation.item,
            item.active || item.href === active ? ui.tw.navigation.active : '',
            item.disabled ? ui.tw.navigation.disabled : '',
          ])
          .on('click', (event) => {
            if (item.disabled) event.preventDefault()
            else onNavigate?.(item)
          }),
      ),
      'nav',
    )
    this.attr('aria-label', label)
    this.attr('aria-orientation', orientation)
    this.class([
      ui.tw.navigation.menu,
      orientation === 'vertical' ? 'flex-col items-stretch' : 'flex-row',
    ])
  }
}
