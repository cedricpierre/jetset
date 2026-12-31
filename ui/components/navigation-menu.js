import { Box, toValue } from '../../dist/index.js'
import { combineOptions, mapOption } from './options.js'
import { ui } from './theme.js'

export class NavigationMenu extends Box {
  constructor(
    items = [],
    { label = 'Main navigation', orientation = 'horizontal', active, onNavigate } = {},
  ) {
    super(
      items.map((item) => {
        const matches = combineOptions(item.href, active, (href, value) => href === value)
        const selected = combineOptions(
          item.active,
          matches,
          (explicit, matches) => explicit || matches,
        )
        const disabled = item.disabled ?? false
        return new Box(item.label, 'a')
          .attr('href', item.href)
          .attr(
            'aria-current',
            mapOption(selected, (value) => (value ? 'page' : null)),
          )
          .attr(
            'aria-disabled',
            mapOption(disabled, (value) => (value ? 'true' : null)),
          )
          .class([
            ui.tw.navigation.item,
            mapOption(selected, (value) => (value ? ui.tw.navigation.active : '')),
            mapOption(disabled, (value) => (value ? ui.tw.navigation.disabled : '')),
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
      mapOption(orientation, (value) =>
        value === 'vertical' ? 'flex-col items-stretch' : 'flex-row',
      ),
    ])
  }
}
