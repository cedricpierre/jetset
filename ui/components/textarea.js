import { Textarea as NativeTextarea, reactive } from '../../dist/index.js'
import { styleField } from './field-style.js'

export class Textarea extends NativeTextarea {
  #placeholder

  #rows

  #color

  #variant

  #size

  #invalid

  #disabled

  #readOnly

  #highlight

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
    this.#placeholder = reactive(placeholder)
    this.#rows = reactive(rows)
    this.#color = reactive(color)
    this.#variant = reactive(variant)
    this.#size = reactive(size)
    this.#invalid = reactive(invalid)
    this.#disabled = reactive(disabled)
    this.#readOnly = reactive(readOnly)
    this.#highlight = reactive(highlight)
    this.attr('placeholder', this.#placeholder).attr('rows', this.#rows)
    styleField(this, {
      color: this.#color,
      variant: this.#variant,
      size: this.#size,
      invalid: this.#invalid,
      disabled: this.#disabled,
      highlight: this.#highlight,
    })
    this.attr('readonly', this.#readOnly)
    this.class('min-h-28 resize-y')
  }
}
