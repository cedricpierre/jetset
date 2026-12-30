import { ScrollArea } from './scroll-area.js'
import { ui } from './theme.js'

export class ChatMessages extends ScrollArea {
  constructor(messages) {
    super(messages, {
      maxHeight: '32rem',
    })
    this.attr('aria-live', 'polite').attr('aria-relevant', 'additions')
    this.class(ui.tw.layout.stack)
  }
}
