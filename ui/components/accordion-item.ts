import { Box, type Content, Details, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class AccordionItem extends Details {
  constructor(title: Content, content: Content, { open = false }: { open?: Value<boolean> } = {}) {
    super(
      [
        new Box(title, 'summary').class(ui.tw.accordion.trigger),
        new Box(content, 'div').class(ui.tw.accordion.content),
      ],
      open,
    )
    this.class(ui.tw.accordion.item)
  }
}
