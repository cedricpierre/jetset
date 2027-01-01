import { Radio as NativeRadio, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Radio extends NativeRadio {
  constructor(
    name,
    value,
    selected,
    { color = 'primary', size = 'md', disabled = false, label = value } = {},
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
