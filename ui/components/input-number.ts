import type { Value } from '../../dist/index.js'
import { type InputOptions, TextInput } from './input.js'

export interface InputNumberOptions extends Omit<InputOptions, 'type'> {
  min?: Value<number | string>
  max?: Value<number | string>
  step?: Value<number | string>
}

export class InputNumber extends TextInput {
  constructor(
    name: Value<string>,
    value?: Value<string>,
    { min, max, step = 1, ...options }: InputNumberOptions = {},
  ) {
    super(name, value, {
      ...options,
      type: 'number',
    })
    this.attr('min', min).attr('max', max).attr('step', step)
  }
}
