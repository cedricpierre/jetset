import { isWritableReactive, reactive } from '../../dist/index.js'
import { Button } from './button.js'
import { ui } from './theme.js'

export class Toggle extends Button {
  #pressed

  #disabled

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
    const disabledState = reactive(disabled)
    super(label, {
      color,
      variant,
      size,
      disabled,
    })
    this.#pressed = state
    this.#disabled = disabledState
    this.class([
      ui.tw.toggle.base,
      () => (this.#pressed.value ? ui.tw.toggle.active : ui.tw.toggle.inactive),
    ])
    this.attr('aria-pressed', () => String(this.#pressed.value))
    this.on('click', () => {
      if (this.#disabled.value) return
      const next = !this.#pressed.value
      if (isWritableReactive(this.#pressed)) this.#pressed.value = next
      onChange?.(next)
    })
    this.attr('data-state', () => (this.#pressed.value ? 'on' : 'off'))
  }
}
