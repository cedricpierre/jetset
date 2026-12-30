import { Input } from '../../dist/index.js'
import { ui } from './theme.js'

export class InputDate extends Input {
  constructor(name, value) {
    super(name, value, 'date')
    this.class(ui.tw.field.base)
  }
}
