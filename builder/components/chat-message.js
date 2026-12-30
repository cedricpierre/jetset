import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ChatMessage extends Box {
  constructor(content, { role = 'assistant', name = role } = {}) {
    super(
      [
        new Box(name, 'strong').style(ui.text.label),
        new Box(content, 'div').style(ui.typography.p),
      ],
      'article',
    )
    this.attr('aria-label', `${name} message`)
    this.style({
      ...ui.surface.base,
      display: 'grid',
      gap: '0.4rem',
      padding: '0.9rem',
      justifySelf: role === 'user' ? 'end' : 'start',
      maxWidth: 'min(90%, 42rem)',
    })
  }
}
