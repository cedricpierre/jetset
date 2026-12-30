import { Card } from './card.js'
import { ui } from './theme.js'

export class ChatTool extends Card {
  constructor(name, content, { status = 'complete' } = {}) {
    super([
      name,
      content,
      status,
    ])
    this.attr('aria-label', `Tool ${name}: ${status}`)
    this.style({
      ...ui.surface.card,
      display: 'grid',
      gap: '0.5rem',
    })
  }
}
