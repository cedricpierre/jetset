import { Checkbox as NativeCheckbox, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface CheckboxOptions {
  label?: Value<string>
  color?: Value<keyof typeof ui.tw.checkbox.colors>
  size?: Value<keyof typeof ui.tw.checkbox.sizes>
  disabled?: Value<boolean>
  indeterminate?: Value<boolean>
  value?: Value<string | number | boolean>
  invalid?: Value<boolean>
}

export class Checkbox extends NativeCheckbox {
  constructor(
    checked?: Value<boolean>,
    {
      label = '',
      color = 'primary',
      size = 'md',
      disabled = false,
      indeterminate = false,
      value,
      invalid = false,
    }: CheckboxOptions = {},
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
