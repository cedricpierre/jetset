import { TextInput } from './input.js'

export class InputDate extends TextInput {
  constructor(name, value, options = {}) {
    super(name, value, {
      ...options,
      type: 'date',
    })
  }
}
