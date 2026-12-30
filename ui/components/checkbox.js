import { Checkbox as NativeCheckbox } from '../../dist/index.js'
import { ui } from './theme.js'

export class Checkbox extends NativeCheckbox {
  constructor(
    checked,
    {
      label = '',
      color = 'primary',
      size = 'md',
      disabled = false,
      indeterminate = false,
      value,
      invalid = false,
    } = {},
  ) {
    super(checked)
    const normalizedColor = ui.tw.checkbox.colors[color] ? color : 'primary'
    const normalizedSize = ui.tw.checkbox.sizes[size] ? size : 'md'
    this.class([
      ui.tw.checkbox.base,
      ui.tw.checkbox.sizes[normalizedSize],
      ui.tw.checkbox.colors[normalizedColor],
      disabled ? ui.tw.checkbox.disabled : '',
    ])
    if (label) this.attr('aria-label', label)
    if (value !== undefined) this.value(String(value))
    if (disabled) this.attr('disabled', true)
    if (invalid) this.attr('aria-invalid', 'true')
    if (indeterminate) this.attr('aria-checked', 'mixed')
    this.attr('data-color', normalizedColor).attr('data-size', normalizedSize)
    this.indeterminate = indeterminate
  }

  onMount() {
    if (this.element) this.element.indeterminate = this.indeterminate
  }
}
