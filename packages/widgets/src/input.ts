import { toValue } from 'packages/core/src/reactivity.js'
import type { Value } from '../../dom/src/index.js'
import { Field } from './field.js'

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

export class Input extends Field<HTMLInputElement> {
  constructor(name: Value<string>, value?: Value<string>, type: InputType = 'text') {
    super([], 'input')

    this.type(type)
    this.name(name)

    if (value === undefined) return
    this.bind(
      value,
      (element, next) => {
        if (element.type !== 'file' && element.value !== next) element.value = next
      },
      {
        event: 'input',
        read: (element) => element.value,
        shouldRead: (element) => element.type !== 'file',
      },
    )
  }

  type(value: Value<InputType>): this {
    return this.attr('type', value)
  }
  placeholder(value: Value<string>): this {
    return this.attr('placeholder', value)
  }
  autocomplete(value: Value<string>): this {
    return this.attr('autocomplete', toValue(value) ? 'on' : 'off')
  }
  list(id: Value<string>): this {
    return this.attr('list', id)
  }
  readOnly(value: Value<boolean> = true): this {
    return this.attr('readonly', toValue(value) ? 'readOnly' : null)
  }
}
