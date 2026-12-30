import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class NavigationMenu extends Box {
  #active

  #orientation

  #itemStates

  constructor(
    items = [],
    { label = 'Main navigation', orientation = 'horizontal', active, onNavigate } = {},
  ) {
    const activeState = reactive(active)
    const orientationState = reactive(orientation)
    const itemStates = items.map((item) => ({
      active: reactive(item.active ?? false),
      disabled: reactive(item.disabled ?? false),
    }))
    super(
      items.map((item, index) =>
        new Box(item.label, 'a')
          .attr('href', item.href)
          .attr('aria-current', () =>
            this.#itemStates[index].active.value || item.href === this.#active.value
              ? 'page'
              : null,
          )
          .attr('aria-disabled', () => (this.#itemStates[index].disabled.value ? 'true' : null))
          .class([
            ui.tw.navigation.item,
            () =>
              this.#itemStates[index].active.value || item.href === this.#active.value
                ? ui.tw.navigation.active
                : '',
            () => (this.#itemStates[index].disabled.value ? ui.tw.navigation.disabled : ''),
          ])
          .on('click', (event) => {
            if (this.#itemStates[index].disabled.value) event.preventDefault()
            else onNavigate?.(item)
          }),
      ),
      'nav',
    )
    this.#active = activeState
    this.#orientation = orientationState
    this.#itemStates = itemStates
    this.attr('aria-label', label)
    this.attr('aria-orientation', this.#orientation)
    this.class([
      ui.tw.navigation.menu,
      () => (this.#orientation.value === 'vertical' ? 'flex-col items-stretch' : 'flex-row'),
    ])
  }
}
