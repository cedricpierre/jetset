import type { Content, Value } from '../../dist/index.js'
import { AccordionItem } from './accordion-item.js'

export class ChatReasoning extends AccordionItem {
  constructor(
    content: Content,
    { title = 'Reasoning', open = false }: { title?: Content; open?: Value<boolean> } = {},
  ) {
    super(title, content, {
      open,
    })
    this.attr('data-ui', 'chat-reasoning')
  }
}
