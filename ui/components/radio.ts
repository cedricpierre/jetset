import { Radio as NativeRadio, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface RadioOptions {
  color?: Value<keyof typeof ui.tw.checkbox.colors>
  size?: Value<keyof typeof ui.tw.radio.sizes>
  disabled?: Value<boolean>
  label?: Value<string>
}

export class Radio extends NativeRadio {
  constructor(
    name: Value<string>,
    value: string,
    selected?: Value<string | undefined>,
    { color = 'primary', size = 'md', disabled = false, label = value }: RadioOptions = {},
  ) {
    super(name, value, selected)
    this.class([
      ui.tw.radio.base,
      () => ui.tw.radio.sizes[toValue(size)],
      () => ui.tw.checkbox.colors[toValue(color)],
      { [ui.tw.checkbox.disabled]: disabled },
    ])
    this.attr('aria-label', label)
    this.attr('disabled', disabled)
    this.data('color', color)
    this.data('size', size)
  }
}
