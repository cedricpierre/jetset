import { Box, toValue, type Value } from '../../dist/index.js'
import type { LinkItem } from './link.js'
import { ui } from './theme.js'

export interface NavigationItem extends LinkItem {
  active?: Value<boolean>
  disabled?: Value<boolean>
}

export interface NavigationMenuOptions<T extends NavigationItem> {
  label?: Value<string>
  orientation?: Value<'horizontal' | 'vertical'>
  active?: Value<string>
  onNavigate?: (item: T) => void
}

export class NavigationMenu<T extends NavigationItem> extends Box {
  constructor(
    items: readonly T[] = [],
    {
      label = 'Main navigation',
      orientation = 'horizontal',
      active,
      onNavigate,
    }: NavigationMenuOptions<T> = {},
  ) {
    super(
      items.map((item) => {
        const selected = () => toValue(item.active) || toValue(item.href) === toValue(active)
        const disabled = item.disabled ?? false
        return new Box(item.label, 'a')
          .attr('href', item.href)
          .attr('aria-current', () => (selected() ? 'page' : null))
          .attr('aria-disabled', disabled)
          .class([ui.tw.navigation.item, { [ui.tw.navigation.active]: selected }])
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
