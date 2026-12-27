import type { Value } from '../../dom/src/index.js'
import { Field } from './field.js'

export class Textarea extends Field<HTMLTextAreaElement> {
  constructor(value?: Value<string>) {
    super([], 'textarea')
    if (value !== undefined)
      this.bind(value, 'value', 'input', {
        skipEqual: true,
      })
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
