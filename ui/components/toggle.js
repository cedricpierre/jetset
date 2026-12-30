import { Button, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Toggle extends Button {
  constructor(
    label,
    {
      pressed = false,
      onChange,
      color = 'primary',
      variant = 'soft',
      size = 'md',
      disabled = false,
    } = {},
  ) {
    const state = reactive(pressed)
    super(label, {
      color,
      variant,
      size,
      disabled,
    })
    this.class([
      ui.tw.toggle.base,
      () => (state.value ? ui.tw.toggle.active : ui.tw.toggle.inactive),
    ])
    this.attr('aria-pressed', () => String(state.value))
    this.on('click', () => {
      if (disabled) return
      state.value = !state.value
      onChange?.(state.value)
    })
    this.attr('data-state', () => (state.value ? 'on' : 'off'))
  }
}
