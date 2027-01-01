import { Input as NativeInput, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class TextInput extends NativeInput {
  constructor(name, value, { type = 'text', placeholder = '', readOnly = false, ...options } = {}) {
    super(name, value, type)
    const {
      color = 'primary',
      variant = 'outline',
      size = 'md',
      invalid = false,
      disabled = false,
      highlight = false,
    } = options
    this.class([
      ui.tw.field.base,
      () => ui.tw.field.variants[toValue(variant)],
      () => ui.tw.field.sizes[toValue(size)],
      () => ui.tw.field.colors[toValue(color)],
      { [ui.tw.field.invalid]: invalid },
      { [ui.tw.field.disabled]: disabled },
      { ['ring-4 ring-primary/15']: highlight },
    ])
      .attr('disabled', disabled)
      .attr('aria-invalid', invalid)
      .data('color', color)
      .data('variant', variant)
      .data('size', size)
    this.attr('placeholder', placeholder).attr('readonly', readOnly)
  }
}
