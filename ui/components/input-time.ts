import type { Value } from '../../dist/index.js'
import { type InputOptions, TextInput } from './input.js'

export interface InputTimeOptions extends Omit<InputOptions, 'type'> {
  step?: Value<number | string>
}

export class InputTime extends TextInput {
  constructor(
    name: Value<string>,
    value?: Value<string>,
    { step, ...options }: InputTimeOptions = {},
  ) {
    super(name, value, {
      ...options,
      type: 'time',
    })
    this.attr('step', step)
  }
}
