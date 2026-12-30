import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Collapsible extends Box {
  constructor(label, content, { open = false } = {}) {
    super(
      [
        new Box(label, 'summary').style(ui.text.label),
        content,
      ],
      'details',
    )
    if (open) this.attr('open', '')
    this.style({
      ...ui.surface.base,
      padding: '1rem',
    })
  }
}
