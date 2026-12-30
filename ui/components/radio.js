import { Radio as NativeRadio } from '../../dist/index.js'
import { ui } from './theme.js'

export class Radio extends NativeRadio {
  constructor(
    name,
    value,
    selected,
    { color = 'primary', size = 'md', disabled = false, label = value } = {},
  ) {
    super(name, value, selected)
    const normalizedColor = ui.tw.checkbox.colors[color] ? color : 'primary'
    const normalizedSize = ui.tw.radio.sizes[size] ? size : 'md'
    this.class([
      ui.tw.radio.base,
      ui.tw.radio.sizes[normalizedSize],
      ui.tw.checkbox.colors[normalizedColor],
      disabled ? ui.tw.checkbox.disabled : '',
    ])
    this.attr('aria-label', String(label))
    if (disabled) this.attr('disabled', true)
    this.attr('data-color', normalizedColor).attr('data-size', normalizedSize)
  }
}
