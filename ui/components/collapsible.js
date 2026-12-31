import { Box, Details } from '../../dist/index.js'
import { ui } from './theme.js'

export class Collapsible extends Details {
  constructor(label, content, { open = false } = {}) {
    super(
      [
        new Box(label, 'summary').class(ui.tw.text.label),
        content,
      ],
      open,
    )
    this.class(ui.tw.collapsible)
  }
}
