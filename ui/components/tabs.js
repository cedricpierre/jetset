import { Box, Button, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Tabs extends Box {
  constructor(
    items,
    active,
    onSelect,
    { variant = 'pill', orientation = 'horizontal', label = 'Tabs', disabled = [] } = {},
  ) {
    const selection = reactive(active)
    const normalizedVariant = ui.tw.tabs.variants[variant] ? variant : 'pill'
    const recipe = ui.tw.tabs.variants[normalizedVariant]
    const tabs = items.map((item, index) => {
      const selected = () => item.value === selection.value
      const isDisabled = item.disabled || disabled.includes(item.value)
      const button = new Button(item.label, {
        color: 'neutral',
        variant: 'ghost',
        size: 'sm',
      })
        .attr('id', item.id ?? `jetset-tab-${index + 1}`)
        .attr('role', 'tab')
        .attr('aria-controls', item.panelId ?? `jetset-tab-panel-${index + 1}`)
        .attr('aria-selected', () => String(selected()))
        .attr('tabindex', () => (selected() ? '0' : '-1'))
        .attr('disabled', Boolean(isDisabled))
        .class([
          ui.tw.navigation.item,
          () => (selected() ? recipe.active : ''),
          isDisabled ? ui.tw.tabs.disabled : '',
        ])
        .on('click', () => {
          if (isDisabled) return
          selection.value = item.value
          onSelect?.(item.value)
        })
      return button
    })
    super(tabs, 'div')
    this.attr('role', 'tablist').attr('aria-label', label)
    this.attr('aria-orientation', orientation)
    this.attr('data-variant', normalizedVariant)
    this.class([
      ui.tw.tabs.base,
      recipe.list,
      orientation === 'vertical' ? 'flex-col items-stretch' : 'flex-row',
    ])
  }

  static panel(
    content,
    { id = 'jetset-tab-panel', labelledBy = 'jetset-tab-1', hidden = false } = {},
  ) {
    return new Box(content, 'div')
      .attr('id', id)
      .attr('role', 'tabpanel')
      .attr('aria-labelledby', labelledBy)
      .attr('hidden', hidden)
      .class(ui.tw.tabs.panel)
  }
}
