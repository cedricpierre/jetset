import { Box, isReactive, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class NavigationMenu extends Box {
  constructor(
    items = [],
    { label = 'Main navigation', orientation = 'horizontal', active, onNavigate } = {},
  ) {
    super(
      items.map((item) => {
        const matches =
          isReactive(item.href) ||
          typeof item.href === 'function' ||
          isReactive(active) ||
          typeof active === 'function'
            ? () => toValue(item.href) === toValue(active)
            : item.href === active
        const selected =
          isReactive(item.active) ||
          typeof item.active === 'function' ||
          typeof matches === 'function'
            ? () => toValue(item.active) || toValue(matches)
            : item.active || matches
        const disabled = item.disabled ?? false
        return new Box(item.label, 'a')
          .attr('href', item.href)
          .attr(
            'aria-current',
            typeof selected === 'function'
              ? () => (toValue(selected) ? 'page' : null)
              : selected
                ? 'page'
                : null,
          )
          .attr(
            'aria-disabled',
            isReactive(disabled) || typeof disabled === 'function'
              ? () => (toValue(disabled) ? 'true' : null)
              : disabled
                ? 'true'
                : null,
          )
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
      isReactive(orientation) || typeof orientation === 'function'
        ? () => (toValue(orientation) === 'vertical' ? 'flex-col items-stretch' : 'flex-row')
        : orientation === 'vertical'
          ? 'flex-col items-stretch'
          : 'flex-row',
    ])
  }
}
