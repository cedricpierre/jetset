import { Input as NativeInput } from '../../dist/index.js'
import { styleField } from './field-style.js'

export class TextInput extends NativeInput {
  constructor(
    name,
    value,
    {
      type = 'text',
      placeholder = '',
      invalid = false,
      color = 'primary',
      variant = 'outline',
      size = 'md',
      disabled = false,
      readOnly = false,
      highlight = false,
    } = {},
  ) {
    super(name, value, type)
    this.placeholder(placeholder)
    styleField(this, {
      color,
      variant,
      size,
      invalid,
      disabled,
      highlight,
    })
    this.readOnly(readOnly)
  }
}
