import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class FieldGroup extends Box {
  constructor(fields, { direction = 'vertical' } = {}) {
    super(fields)
    this.style(direction === 'horizontal' ? ui.layout.row : ui.fieldGroup.base)
    this.attr('role', 'group')
  }
}
