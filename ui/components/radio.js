import { Radio as NativeRadio } from '../../dist/index.js'
import { ui } from './theme.js'

export class Radio extends NativeRadio {
  constructor(name, value, selected) {
    super(name, value, selected)
    this.style(ui.radio.base)
  }
}
