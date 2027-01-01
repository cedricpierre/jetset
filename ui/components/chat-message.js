import { Box, isReactive, toValue } from '../../dist/index.js'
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
      isReactive(name) || typeof name === 'function'
        ? () => `${toValue(name)} message`
        : `${name} message`,
    )
    this.class([
      ui.tw.chatMessage.base,
      isReactive(role) || typeof role === 'function'
        ? () => (toValue(role) === 'user' ? ui.tw.chatMessage.user : ui.tw.chatMessage.assistant)
        : role === 'user'
          ? ui.tw.chatMessage.user
          : ui.tw.chatMessage.assistant,
    ])
  }
}
