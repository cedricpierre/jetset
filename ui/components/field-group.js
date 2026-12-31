import { Box } from '../../dist/index.js'
import { mapOption } from './options.js'
import { ui } from './theme.js'

export class FieldGroup extends Box {
  constructor(fields, { direction = 'vertical' } = {}) {
    super(fields)
    this.class(
      mapOption(direction, (value) =>
        value === 'horizontal' ? ui.tw.layout.row : ui.tw.fieldGroup.base,
      ),
    )
    this.attr('role', 'group')
  }
}
