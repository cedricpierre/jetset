import { Input, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class InputNumber extends Input {
  #min

  #max

  #step

  #placeholder

  constructor(name, value, { min, max, step = 1, placeholder = '' } = {}) {
    super(name, value, 'number')
    this.#min = reactive(min)
    this.#max = reactive(max)
    this.#step = reactive(step)
    this.#placeholder = reactive(placeholder)
    this.attr('min', () => (this.#min.value === undefined ? null : String(this.#min.value)))
    this.attr('max', () => (this.#max.value === undefined ? null : String(this.#max.value)))
    this.attr('step', () => String(this.#step.value))
      .attr('placeholder', this.#placeholder)
      .class(ui.tw.field.base)
  }
}
