import { Box, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class FieldGroup extends Box {
  constructor(fields, { direction = 'vertical' } = {}) {
    super(fields)
    this.class(() =>
      toValue(direction) === 'horizontal' ? ui.tw.layout.row : ui.tw.fieldGroup.base,
    )
    this.attr('role', 'group')
  }
}
