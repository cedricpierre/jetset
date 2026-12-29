import type { Value } from '../../dom/src/index'
import { Field } from './field'

export class Checkbox extends Field<HTMLInputElement> {
  constructor(checked?: Value<boolean>) {
    super([], 'input')
    this.attr('type', 'checkbox')
    if (checked === undefined) return
    this.bind(
      checked,
      (element, next) => {
        if (element.checked !== next) element.checked = next
      },
      {
        event: 'change',
        read: (element) => element.checked,
      },
    )
  }

  value(value: Value<string>): this {
    return this.attr('value', value)
  }
}
