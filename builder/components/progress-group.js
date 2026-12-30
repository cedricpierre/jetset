import { Box } from '../../dist/index.js'
import { Progress } from './progress.js'
import { ui } from './theme.js'

export class ProgressGroup extends Box {
  constructor(items) {
    super(
      items.map(({ label, value }) =>
        new Box(
          [
            new Box(label, 'span').style(ui.text.label),
            new Progress(value),
          ],
          'div',
        ).style(ui.fieldGroup.base),
      ),
    )
    this.style(ui.layout.stack)
  }
}
