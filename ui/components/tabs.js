import { Box, isReactive, isWritableReactive, reactive, toValue } from '../../dist/index.js'
import { Button } from './button.js'
import { ui } from './theme.js'

export class Tabs extends Box {
  constructor(
    items,
    active,
    onSelect,
    { variant = 'pill', orientation = 'horizontal', label = 'Tabs', disabled = [] } = {},
  ) {
    const selection = isReactive(active) || typeof active === 'function' ? active : reactive(active)
    const tabs = items.map((item, index) => {
      const selected = () => item.value === toValue(selection)
      const isDisabled =
        isReactive(item.disabled) ||
        typeof item.disabled === 'function' ||
        isReactive(disabled) ||
        typeof disabled === 'function'
          ? () => Boolean(toValue(item.disabled) || toValue(disabled).includes(item.value))
          : Boolean(item.disabled || disabled.includes(item.value))
      return new Button(item.label, {
        color: 'neutral',
        variant: 'ghost',
        size: 'sm',
        disabled: isDisabled,
      })
        .attr('id', item.id ?? `jetset-tab-${index + 1}`)
        .attr('role', 'tab')
        .attr('aria-controls', item.panelId ?? `jetset-tab-panel-${index + 1}`)
        .attr('aria-selected', selected)
        .attr('tabindex', () => (selected() ? 0 : -1))
        .class([
          ui.tw.navigation.item,
          () => (selected() ? ui.tw.tabs.variants[toValue(variant)]?.active : ''),
          { [ui.tw.tabs.disabled]: isDisabled },
        ])
        .on('click', () => {
          if (toValue(isDisabled)) return
          if (isWritableReactive(selection)) selection.value = item.value
          onSelect?.(item.value)
        })
    })
    super(tabs, 'div')
    this.attr('role', 'tablist').attr('aria-label', label)
    this.attr('aria-orientation', orientation)
    this.data('variant', variant)
    this.class([
      ui.tw.tabs.base,
      () => ui.tw.tabs.variants[toValue(variant)]?.list,
      isReactive(orientation) || typeof orientation === 'function'
        ? () => (toValue(orientation) === 'vertical' ? 'flex-col items-stretch' : 'flex-row')
        : orientation === 'vertical'
          ? 'flex-col items-stretch'
          : 'flex-row',
    ])
  }
}
