import {
  Box,
  type Content,
  isReactive,
  isWritableReactive,
  reactive,
  toValue,
  type Value,
} from '../../dist/index.js'
import { Button } from './button.js'
import { ui } from './theme.js'

let nextTabGroup = 0

export interface TabItem {
  label: Content
  value: string
  disabled?: Value<boolean>
  id?: Value<string>
  panelId?: Value<string>
}

export interface TabsOptions {
  variant?: Value<keyof typeof ui.tw.tabs.variants>
  orientation?: Value<'horizontal' | 'vertical'>
  label?: Value<string>
  disabled?: Value<readonly string[]>
}

export class Tabs extends Box {
  constructor(
    items: readonly TabItem[],
    active: Value<string>,
    onSelect?: (tab: string) => void,
    {
      variant = 'pill',
      orientation = 'horizontal',
      label = 'Tabs',
      disabled = [],
    }: TabsOptions = {},
  ) {
    const selection = typeof active === 'function' || isReactive(active) ? active : reactive(active)
    const group = ++nextTabGroup
    const tabs = items.map((item, index) => {
      const selected = () => item.value === toValue(selection)
      const isDisabled = () =>
        Boolean(toValue(item.disabled) || toValue(disabled).includes(item.value))
      return new Button(item.label, {
        color: 'neutral',
        variant: 'ghost',
        size: 'sm',
        disabled: isDisabled,
      })
        .attr('id', item.id ?? `jetset-tab-${group}-${index + 1}`)
        .attr('role', 'tab')
        .attr('aria-controls', item.panelId ?? `jetset-tab-panel-${group}-${index + 1}`)
        .attr('aria-selected', selected)
        .attr('tabindex', () => {
          if (isDisabled()) return -1
          const excluded = toValue(disabled)
          const activeTab = items.find(
            (tab) =>
              tab.value === toValue(selection) &&
              !toValue(tab.disabled) &&
              !excluded.includes(tab.value),
          )
          const firstEnabled =
            activeTab ??
            items.find((tab) => !toValue(tab.disabled) && !excluded.includes(tab.value))
          return firstEnabled === item ? 0 : -1
        })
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
    this.on('keydown', (event) => {
      const enabled = tabs
        .map((tab) => tab.element)
        .filter((element): element is HTMLButtonElement => Boolean(element && !element.disabled))
      const index = enabled.findIndex((element) => element === event.target)
      if (index < 0) return
      const vertical = toValue(orientation) === 'vertical'
      let next: number
      if (event.key === 'Home') next = 0
      else if (event.key === 'End') next = enabled.length - 1
      else if (event.key === (vertical ? 'ArrowDown' : 'ArrowRight'))
        next = (index + 1) % enabled.length
      else if (event.key === (vertical ? 'ArrowUp' : 'ArrowLeft'))
        next = (index + enabled.length - 1) % enabled.length
      else return
      event.preventDefault()
      enabled[next]?.focus()
      enabled[next]?.click()
    })
    this.data('variant', variant)
    this.class([
      ui.tw.tabs.base,
      () => ui.tw.tabs.variants[toValue(variant)]?.list,
      () => (toValue(orientation) === 'vertical' ? 'flex-col items-stretch' : 'flex-row'),
    ])
  }
}
