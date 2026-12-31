import { Box, isWritableReactive, toValue } from '../../dist/index.js'
import { Button } from './button.js'
import { combineOptions, interactiveState, mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class Tabs extends Box {
  constructor(
    items,
    active,
    onSelect,
    { variant = 'pill', orientation = 'horizontal', label = 'Tabs', disabled = [] } = {},
  ) {
    const selection = interactiveState(active)
    const resolvedVariant = recipeKey(variant, ui.tw.tabs.variants, 'pill')
    const tabs = items.map((item, index) => {
      const selected = mapOption(selection, (value) => item.value === value)
      const isDisabled = combineOptions(item.disabled, disabled, (off, values) =>
        Boolean(off || values.includes(item.value)),
      )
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
        .attr(
          'tabindex',
          mapOption(selected, (value) => (value ? 0 : -1)),
        )
        .class([
          ui.tw.navigation.item,
          combineOptions(selected, resolvedVariant, (active, key) =>
            active ? ui.tw.tabs.variants[key].active : '',
          ),
          mapOption(isDisabled, (value) => (value ? ui.tw.tabs.disabled : '')),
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
    this.attr('data-variant', resolvedVariant)
    this.class([
      ui.tw.tabs.base,
      mapOption(resolvedVariant, (key) => ui.tw.tabs.variants[key].list),
      mapOption(orientation, (value) =>
        value === 'vertical' ? 'flex-col items-stretch' : 'flex-row',
      ),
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
      .attr(
        'hidden',
        mapOption(hidden, (value) => (typeof value === 'boolean' ? (value ? '' : null) : value)),
      )
      .class(ui.tw.tabs.panel)
  }
}
