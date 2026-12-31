import { isWritableReactive, toValue } from '../../dist/index.js'
import { Button } from './button.js'
import { interactiveState, mapOption } from './options.js'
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
    const state = interactiveState(pressed)
    super(label, {
      color,
      variant,
      size,
      disabled,
    })
    this.class([
      ui.tw.toggle.base,
      mapOption(state, (value) => (value ? ui.tw.toggle.active : ui.tw.toggle.inactive)),
    ])
    this.attr('aria-pressed', state)
    this.on('click', () => {
      if (toValue(disabled)) return
      const next = !toValue(state)
      if (isWritableReactive(state)) state.value = next
      onChange?.(next)
    })
    this.attr(
      'data-state',
      mapOption(state, (value) => (value ? 'on' : 'off')),
    )
  }
}
