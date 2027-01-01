import { Input as NativeInput, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface FieldStyleOptions {
  color?: Value<keyof typeof ui.tw.field.colors>
  variant?: Value<keyof typeof ui.tw.field.variants>
  size?: Value<keyof typeof ui.tw.field.sizes>
  invalid?: Value<boolean>
  disabled?: Value<boolean>
  highlight?: Value<boolean>
}

export interface InputOptions extends FieldStyleOptions {
  type?: Value<NonNullable<ConstructorParameters<typeof NativeInput>[2]>>
  placeholder?: Value<string>
  readOnly?: Value<boolean>
}

export class TextInput extends NativeInput {
  constructor(
    name: Value<string>,
    value?: Value<string>,
    { type = 'text', placeholder = '', readOnly = false, ...options }: InputOptions = {},
  ) {
    super(name, value)
    this.attr('type', type)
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
