import type { Value } from '../../dom/src/index.js'
import { Field } from './field.js'

export class Textarea extends Field<HTMLTextAreaElement> {
  constructor(value?: Value<string>) {
    super([], 'textarea')
    if (value === undefined) return
    this.bind(
      value,
      (element, next) => {
        if (element.value !== next) element.value = next
      },
      {
        event: 'input',
        read: (element) => element.value,
      },
    )
  }

  placeholder(value: Value<string>): this {
    return this.attr('placeholder', value)
  }
  autocomplete(value: Value<string>): this {
    return this.attr('autocomplete', value)
  }
  rows(value: Value<number>): this {
    return this.attr('rows', value)
  }
  cols(value: Value<number>): this {
    return this.attr('cols', value)
  }
  readOnly(value: Value<boolean> = true): this {
    return this.attr('readonly', value)
  }
}
