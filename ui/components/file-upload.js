import { Input, reactive } from '../../dist/index.js'
import { styleField } from './field-style.js'
import { ui } from './theme.js'

export class FileUpload extends Input {
  #accept

  #multiple

  #disabled

  #size

  #color

  #variant

  #invalid

  #highlight

  #required

  constructor(
    name,
    {
      accept = '*/*',
      multiple = false,
      disabled = false,
      size = 'md',
      color = 'primary',
      variant = 'outline',
      required = false,
    } = {},
  ) {
    super(name, undefined, 'file')
    this.#accept = reactive(accept)
    this.#multiple = reactive(multiple)
    this.#disabled = reactive(disabled)
    this.#size = reactive(size)
    this.#color = reactive(color)
    this.#variant = reactive(variant)
    this.#invalid = reactive(false)
    this.#highlight = reactive(false)
    this.#required = reactive(required)
    this.attr('accept', this.#accept)
    this.attr('multiple', () => (this.#multiple.value ? true : null))
    this.attr('required', () => (this.#required.value ? true : null))
    styleField(this, {
      color: this.#color,
      size: this.#size,
      variant: this.#variant,
      disabled: this.#disabled,
      invalid: this.#invalid,
      highlight: this.#highlight,
    })
    this.class(ui.tw.fileUpload)
  }
}
