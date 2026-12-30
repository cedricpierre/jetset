import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ChatAttachment extends Box {
  constructor(name, { type = 'file', onRemove } = {}) {
    super(
      [
        new Box(type, 'span').class(ui.tw.text.body),
        new Box(name, 'span').class(ui.tw.text.label),
        new Box('×', 'button').attr('aria-label', `Remove ${name}`).on('click', onRemove),
      ],
      'div',
    )
    this.class(ui.tw.chatAttachment)
  }
}
