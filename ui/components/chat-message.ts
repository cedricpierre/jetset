import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class ChatMessage extends Box {
  constructor(
    content: Content,
    { role = 'assistant', name = role }: { role?: Value<string>; name?: Value<string> } = {},
  ) {
    super(
      [
        new Box(name, 'strong').class(ui.tw.text.label),
        new Box(content, 'div').class(ui.tw.typography.p),
      ],
      'article',
    )
    this.attr('aria-label', () => `${toValue(name)} message`)
    this.class([
      ui.tw.chatMessage.base,
      () => (toValue(role) === 'user' ? ui.tw.chatMessage.user : ui.tw.chatMessage.assistant),
    ])
  }
}
