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

    this.attr('type', type)
    this.attr('name', name)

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
}
