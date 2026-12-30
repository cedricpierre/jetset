import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Collapsible extends Box {
  constructor(label, content, { open = false } = {}) {
    super(
      [
        new Box(label, 'summary').class(ui.tw.text.label),
        content,
      ],
      'details',
    )
    if (open) this.attr('open', '')
    this.class(ui.tw.collapsible)
  }
}
