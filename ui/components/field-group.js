import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class FieldGroup extends Box {
  #direction

  constructor(fields, { direction = 'vertical' } = {}) {
    super(fields)
    this.#direction = reactive(direction)
    this.class(
      reactive(() =>
        this.#direction.value === 'horizontal' ? ui.tw.layout.row : ui.tw.fieldGroup.base,
      ),
    )
    this.attr('role', 'group')
  }
}
