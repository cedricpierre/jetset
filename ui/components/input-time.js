import { TextInput } from './input.js'

export class InputTime extends TextInput {
  constructor(name, value, { step, ...options } = {}) {
    super(name, value, {
      ...options,
      type: 'time',
    })
    this.attr('step', step)
  }
}
