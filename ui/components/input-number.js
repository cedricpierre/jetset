import { Input } from '../../dist/index.js'
import { ui } from './theme.js'

export class InputNumber extends Input {
  constructor(name, value, { min, max, step = 1, placeholder = '' } = {}) {
    super(name, value, 'number')
    if (min !== undefined) this.attr('min', String(min))
    if (max !== undefined) this.attr('max', String(max))
    this.attr('step', String(step)).placeholder(placeholder).class(ui.tw.field.base)
  }
}
