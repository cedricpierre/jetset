import { Input, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class InputTime extends Input {
  #step

  constructor(name, value, { step } = {}) {
    super(name, value, 'time')
    this.#step = reactive(step)
    this.attr('step', () => (this.#step.value ? String(this.#step.value) : null))
    this.class(ui.tw.field.base)
  }
}
