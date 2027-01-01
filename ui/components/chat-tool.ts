import type { Content } from '../../dist/index.js'
import { Card } from './card.js'
import { ui } from './theme.js'

export class ChatTool extends Card {
  constructor(name: Content, content: Content, { status = 'complete' }: { status?: Content } = {}) {
    super([name, content, status])
    this.attr('aria-label', `Tool ${name}: ${status}`)
    this.class(ui.tw.chatTool)
  }
}
