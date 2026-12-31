import { TextInput } from './input.js'

export class InputNumber extends TextInput {
  constructor(name, value, { min, max, step = 1, ...options } = {}) {
    super(name, value, {
      ...options,
      type: 'number',
    })
    this.attr('min', min).attr('max', max).attr('step', step)
  }
}
