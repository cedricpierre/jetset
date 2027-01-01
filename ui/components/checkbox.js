import { Checkbox as NativeCheckbox, toValue } from '../../dist/index.js'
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
    this.class([
      ui.tw.checkbox.base,
      () => ui.tw.checkbox.sizes[toValue(size)],
      () => ui.tw.checkbox.colors[toValue(color)],
      { [ui.tw.checkbox.disabled]: disabled },
    ])
    this.attr('aria-label', () => toValue(label) || null)
    if (value !== undefined) this.attr('value', value)
    this.attr('disabled', disabled)
    this.attr('aria-invalid', invalid)
    this.attr('aria-checked', () => (toValue(indeterminate) ? 'mixed' : null))
    this.data('color', color)
    this.data('size', size)
    this.bind(
      indeterminate,
      (element, value) => {
        element.indeterminate = value
      },
      {
        event: 'change',
        read: (element) => element.indeterminate,
      },
    )
  }
}
