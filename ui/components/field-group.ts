import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class FieldGroup extends Box {
  constructor(
    fields: Content,
    { direction = 'vertical' }: { direction?: Value<'vertical' | 'horizontal'> } = {},
  ) {
    super(fields)
    this.class(() =>
      toValue(direction) === 'horizontal' ? ui.tw.layout.row : ui.tw.fieldGroup.base,
    )
    this.attr('role', 'group')
  }
}
