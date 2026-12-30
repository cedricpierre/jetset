import { Textarea as NativeTextarea } from '../../dist/index.js'
import { styleField } from './field-style.js'

export class Textarea extends NativeTextarea {
  constructor(
    value,
    {
      placeholder = '',
      rows = 4,
      color = 'primary',
      variant = 'outline',
      size = 'md',
      invalid = false,
      disabled = false,
      readOnly = false,
      highlight = false,
    } = {},
  ) {
    super(value)
    this.placeholder(placeholder).rows(rows)
    styleField(this, {
      color,
      variant,
      size,
      invalid,
      disabled,
      highlight,
    })
    this.readOnly(readOnly)
    this.class('min-h-28 resize-y')
  }
}
