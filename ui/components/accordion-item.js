import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class AccordionItem extends Box {
  constructor(title, content, { open = false } = {}) {
    super(
      [
        new Box(title, 'summary').class(ui.tw.accordion.trigger),
        new Box(content, 'div').class(ui.tw.accordion.content),
      ],
      'details',
    )
    if (open) this.attr('open', '')
    this.class(ui.tw.accordion.item)
  }
}
