import { Box, isReactive, isWritableReactive, reactive, toValue } from '../../dist/index.js'
import { Button } from './button.js'
import { ui } from './theme.js'

export class Tabs extends Box {
  #active

  #variant

  #orientation

  #disabled

  constructor(
    items,
    active,
    onSelect,
    { variant = 'pill', orientation = 'horizontal', label = 'Tabs', disabled = [] } = {},
  ) {
    const selection = reactive(active)
    const variantState = reactive(variant)
    const orientationState = reactive(orientation)
    const disabledState = reactive(disabled)
    const tabs = items.map((item, index) => {
      const selected = () => item.value === this.#active.value
      const isDisabled = () =>
        Boolean(toValue(item.disabled) || this.#disabled.value.includes(item.value))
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
        .attr('disabled', isDisabled)
        .class([
          ui.tw.navigation.item,
          () => {
            const key = ui.tw.tabs.variants[this.#variant.value] ? this.#variant.value : 'pill'
            return selected() ? ui.tw.tabs.variants[key].active : ''
          },
          () => (isDisabled() ? ui.tw.tabs.disabled : ''),
        ])
        .on('click', () => {
          if (isDisabled()) return
          if (isWritableReactive(this.#active)) this.#active.value = item.value
          onSelect?.(item.value)
        })
      return button
    })
    super(tabs, 'div')
    this.#active = selection
    this.#variant = variantState
    this.#orientation = orientationState
    this.#disabled = disabledState
    this.attr('role', 'tablist').attr('aria-label', label)
    this.attr('aria-orientation', this.#orientation)
    this.attr('data-variant', () =>
      ui.tw.tabs.variants[this.#variant.value] ? this.#variant.value : 'pill',
    )
    this.class([
      ui.tw.tabs.base,
      reactive(() => {
        const key = ui.tw.tabs.variants[this.#variant.value] ? this.#variant.value : 'pill'
        return ui.tw.tabs.variants[key].list
      }),
      () => (this.#orientation.value === 'vertical' ? 'flex-col items-stretch' : 'flex-row'),
    ])
  }

  static panel(
    content,
    { id = 'jetset-tab-panel', labelledBy = 'jetset-tab-1', hidden = false } = {},
  ) {
    const hiddenAttribute = (value) => (typeof value === 'boolean' ? (value ? '' : null) : value)
    const visibility =
      isReactive(hidden) || typeof hidden === 'function'
        ? () => hiddenAttribute(toValue(hidden))
        : hiddenAttribute(hidden)
    return new Box(content, 'div')
      .attr('id', id)
      .attr('role', 'tabpanel')
      .attr('aria-labelledby', labelledBy)
      .attr('hidden', visibility)
      .class(ui.tw.tabs.panel)
  }
}
