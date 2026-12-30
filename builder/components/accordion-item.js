import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class AccordionItem extends Box {
  constructor(title, content, { open = false } = {}) {
    super(
      [
        new Box(title, 'summary').style(ui.text.label),
        new Box(content, 'div').style(ui.typography.p),
      ],
      'details',
    )
    if (open) this.attr('open', '')
    this.style({
      padding: '1rem',
      borderBottom: `1px solid ${ui.surface.base.borderColor}`,
    })
  }
}
