import { AccordionItem } from './accordion-item.js'

export class ChatReasoning extends AccordionItem {
  constructor(content, { title = 'Reasoning', open = false } = {}) {
    super(title, content, {
      open,
    })
    this.data('ui', 'chat-reasoning')
  }
}
