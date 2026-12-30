import { Button, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Toggle extends Button {
  constructor(label, { pressed = false, onChange } = {}) {
    const state = reactive(pressed)
    super(label)
    this.style({
      ...ui.navigation.item,
      backgroundColor: () => (state.value ? ui.navigation.active.backgroundColor : 'transparent'),
      borderColor: () => (state.value ? ui.navigation.active.borderColor : 'transparent'),
      color: () => (state.value ? ui.navigation.active.color : ui.navigation.item.color),
    })
    this.attr('aria-pressed', () => String(state.value))
    this.on('click', () => {
      state.value = !state.value
      onChange?.(state.value)
    })
  }
}
