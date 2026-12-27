import { isReactive } from '../../core/src/index.js'
import { type Value, Widget } from '../../dom/src/index.js'

export class Checkbox extends Widget<HTMLInputElement> {
  constructor(checked?: Value<boolean>) {
    super([], 'input')
    this.attr('type', 'checkbox')
    if (checked === undefined) return

    this.bind(checked, (element, next) => {
      element.checked = next
    })
    if (typeof checked === 'object' && isReactive(checked)) {
      this.on('change', () => {
        if (this.element) checked.value = this.element.checked
      })
    }
  }

  name(value: Value<string>): this {
    return this.attr('name', value)
  }
  value(value: Value<string>): this {
    return this.attr('value', value)
  }
  required(value: Value<boolean> = true): this {
    return this.attr('required', value)
  }
  disabled(value: Value<boolean> = true): this {
    return this.attr('disabled', value)
  }
}
