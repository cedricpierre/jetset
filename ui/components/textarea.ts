import { Textarea as NativeTextarea, toValue, type Value } from '../../dist/index.js'
import type { FieldStyleOptions } from './input.js'
import { ui } from './theme.js'

export interface TextareaOptions extends FieldStyleOptions {
  placeholder?: Value<string>
  rows?: Value<number>
  readOnly?: Value<boolean>
}

export class Textarea extends NativeTextarea {
  constructor(
    value?: Value<string>,
    { placeholder = '', rows = 4, readOnly = false, ...options }: TextareaOptions = {},
  ) {
    super(value)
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
    this.attr('placeholder', placeholder).attr('rows', rows).attr('readonly', readOnly)
    this.class('min-h-28 resize-y')
  }
}
