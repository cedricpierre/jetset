import { Box, type Content, type Value } from '../../dist/index.js'
import { Progress } from './progress.js'
import { ui } from './theme.js'

export class ProgressGroup extends Box {
  constructor(items: readonly { label: Content; value: Value<number> }[]) {
    super(
      items.map(({ label, value }) =>
        new Box([new Box(label, 'span').class(ui.tw.text.label), new Progress(value)], 'div').class(
          ui.tw.fieldGroup.base,
        ),
      ),
    )
    this.class(ui.tw.layout.stack)
  }
}
