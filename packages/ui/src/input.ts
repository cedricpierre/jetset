import type { Value } from '../../dom/src/index'
import { Field } from './field'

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

    if (value !== undefined) this.bind(value, 'value', 'input', { skipEqual: true })
  }

  type(value: Value<InputType>): this {
    return this.attr('type', value)
  }
  list(id: Value<string>): this {
    return this.attr('list', id)
  }
  readOnly(value: Value<boolean> = true): this {
    return this.attr('readonly', value)
  }
}
