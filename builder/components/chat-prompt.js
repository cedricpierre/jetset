import { Textarea } from './textarea.js'

export class ChatPrompt extends Textarea {
  constructor(value, { placeholder = 'Send a message…' } = {}) {
    super(value, {
      placeholder,
      rows: 3,
    })
    this.attr('aria-label', 'Chat prompt')
  }
}
