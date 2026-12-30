import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class ChatMessage extends Box {
  #role

  #name

  constructor(content, { role = 'assistant', name = role } = {}) {
    const roleState = reactive(role)
    const nameState = reactive(name)
    super(
      [
        new Box(nameState, 'strong').class(ui.tw.text.label),
        new Box(content, 'div').class(ui.tw.typography.p),
      ],
      'article',
    )
    this.#role = roleState
    this.#name = nameState
    this.attr('aria-label', () => `${this.#name.value} message`)
    this.class([
      ui.tw.chatMessage.base,
      () => (this.#role.value === 'user' ? ui.tw.chatMessage.user : ui.tw.chatMessage.assistant),
    ])
  }
}
