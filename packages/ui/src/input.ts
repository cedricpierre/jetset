import { isReactive } from '../../core/src/index.js'
import { type Value, Widget } from '../../dom/src/index.js'

type InputType =
  | 'button'
  | 'checkbox'
  | 'color'
  | 'date'
  | 'datetime-local'
  | 'email'
  | 'file'
  | 'hidden'
  | 'image'
  | 'month'
  | 'number'
  | 'password'
  | 'radio'
  | 'range'
  | 'reset'
  | 'search'
  | 'submit'
  | 'tel'
  | 'text'
  | 'time'
  | 'url'
  | 'week'

export class Input extends Widget<HTMLInputElement> {
  constructor(value?: Value<string>) {
    super([], 'input')
    if (value === undefined) return

    this.bind(value, (element, next) => {
      if (element.value !== next) element.value = next
    })
    if (typeof value === 'object' && isReactive(value)) {
      this.on('input', () => {
        if (this.element) value.value = this.element.value
      })
    }
  }

  type(value: Value<InputType>): this {
    return this.attr('type', value)
  }
  name(value: Value<string>): this {
    return this.attr('name', value)
  }
  placeholder(value: Value<string>): this {
    return this.attr('placeholder', value)
  }
  autocomplete(value: Value<string>): this {
    return this.attr('autocomplete', value)
  }
  required(value: Value<boolean> = true): this {
    return this.attr('required', value)
  }
  disabled(value: Value<boolean> = true): this {
    return this.attr('disabled', value)
  }
  readOnly(value: Value<boolean> = true): this {
    return this.attr('readonly', value)
  }
}
