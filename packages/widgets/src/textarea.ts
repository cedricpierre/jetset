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
}
