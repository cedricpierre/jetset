import { Checkbox as NativeCheckbox } from '../../dist/index.js'
import { ui } from './theme.js'

export class Checkbox extends NativeCheckbox {
  constructor(checked, { label = '' } = {}) {
    super(checked)
    this.style(ui.checkbox.base)
    if (label) this.attr('aria-label', label)
  }
}
