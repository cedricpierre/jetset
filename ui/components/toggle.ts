import {
  type Content,
  isReactive,
  isWritableReactive,
  reactive,
  toValue,
  type Value,
} from '../../dist/index.js'
import { Button, type ButtonOptions } from './button.js'
import { ui } from './theme.js'

export interface ToggleOptions extends Pick<
  ButtonOptions,
  'color' | 'variant' | 'size' | 'disabled'
> {
  pressed?: Value<boolean>
  onChange?: (pressed: boolean) => void
}

export class Toggle extends Button {
  constructor(
    label: Content,
    {
      pressed = false,
      onChange,
      color = 'primary',
      variant = 'soft',
      size = 'md',
      disabled = false,
    }: ToggleOptions = {},
  ) {
    const state = typeof pressed === 'function' || isReactive(pressed) ? pressed : reactive(pressed)
    super(label, {
      color,
      variant,
      size,
      disabled,
    })
    this.class([
      ui.tw.toggle.base,
      () => (toValue(state) ? ui.tw.toggle.active : ui.tw.toggle.inactive),
    ])
    this.attr('aria-pressed', state)
    this.on('click', () => {
      if (toValue(disabled)) return
      const next = !toValue(state)
      if (isWritableReactive(state)) state.value = next
      onChange?.(next)
    })
    this.attr('data-state', () => (toValue(state) ? 'on' : 'off'))
  }
}
