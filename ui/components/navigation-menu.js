import { Box, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class NavigationMenu extends Box {
  constructor(
    items = [],
    { label = 'Main navigation', orientation = 'horizontal', active, onNavigate } = {},
  ) {
    super(
      items.map((item) => {
        const selected = () => toValue(item.active) || toValue(item.href) === toValue(active)
        const disabled = item.disabled ?? false
        return new Box(item.label, 'a')
          .attr('href', item.href)
          .attr('aria-current', () => (selected() ? 'page' : null))
          .attr('aria-disabled', disabled)
          .class([
            ui.tw.navigation.item,
            { [ui.tw.navigation.active]: selected },
            { [ui.tw.navigation.disabled]: disabled },
          ])
          .on('click', (event) => {
            if (toValue(disabled)) event.preventDefault()
            else onNavigate?.(item)
          })
      }),
      'nav',
    )
    this.attr('aria-label', label)
    this.attr('aria-orientation', orientation)
    this.class([
      ui.tw.navigation.menu,
      () => (toValue(orientation) === 'vertical' ? 'flex-col items-stretch' : 'flex-row'),
    ])
  }
}
