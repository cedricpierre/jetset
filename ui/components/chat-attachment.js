import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ChatAttachment extends Box {
  constructor(name, { type = 'file', onRemove } = {}) {
    super(
      [
        new Box(type, 'span').style(ui.text.body),
        new Box(name, 'span').style(ui.text.label),
        new Box('×', 'button').attr('aria-label', `Remove ${name}`).on('click', onRemove),
      ],
      'div',
    )
    this.style({
      ...ui.surface.base,
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 0.75rem',
    })
  }
}
