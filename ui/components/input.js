import { Input as NativeInput, reactive } from '../../dist/index.js'
import { styleField } from './field-style.js'

export class TextInput extends NativeInput {
  #placeholder

  #color

  #variant

  #size

  #invalid

  #disabled

  #readOnly

  #highlight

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
    this.#placeholder = reactive(placeholder)
    this.#color = reactive(color)
    this.#variant = reactive(variant)
    this.#size = reactive(size)
    this.#invalid = reactive(invalid)
    this.#disabled = reactive(disabled)
    this.#readOnly = reactive(readOnly)
    this.#highlight = reactive(highlight)
    this.attr('placeholder', this.#placeholder)
    styleField(this, {
      color: this.#color,
      variant: this.#variant,
      size: this.#size,
      invalid: this.#invalid,
      disabled: this.#disabled,
      highlight: this.#highlight,
    })
    this.attr('readonly', this.#readOnly)
  }
}
