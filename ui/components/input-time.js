import { Input } from '../../dist/index.js'
import { ui } from './theme.js'

export class InputTime extends Input {
  constructor(name, value, { step } = {}) {
    super(name, value, 'time')
    if (step) this.attr('step', String(step))
    this.class(ui.tw.field.base)
  }
}
