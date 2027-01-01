import type { Content } from '../../dist/index.js'
import { ScrollArea } from './scroll-area.js'
import { ui } from './theme.js'

export class ChatMessages extends ScrollArea {
  constructor(messages: Content) {
    super(messages, {
      maxHeight: '32rem',
    })
    this.attr('aria-live', 'polite').attr('aria-relevant', 'additions')
    this.class(ui.tw.layout.stack)
  }
}
