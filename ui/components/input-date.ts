import type { Value } from '../../dist/index.js'
import { type InputOptions, TextInput } from './input.js'

export class InputDate extends TextInput {
  constructor(
    name: Value<string>,
    value?: Value<string>,
    options: Omit<InputOptions, 'type'> = {},
  ) {
    super(name, value, {
      ...options,
      type: 'date',
    })
  }
}
