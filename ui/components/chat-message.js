import { Box } from '../../dist/index.js'
import { mapOption } from './options.js'
import { ui } from './theme.js'

export class ChatMessage extends Box {
  constructor(content, { role = 'assistant', name = role } = {}) {
    super(
      [
        new Box(name, 'strong').class(ui.tw.text.label),
        new Box(content, 'div').class(ui.tw.typography.p),
      ],
      'article',
    )
    this.attr(
      'aria-label',
      mapOption(name, (value) => `${value} message`),
    )
    this.class([
      ui.tw.chatMessage.base,
      mapOption(role, (value) =>
        value === 'user' ? ui.tw.chatMessage.user : ui.tw.chatMessage.assistant,
      ),
    ])
  }
}
