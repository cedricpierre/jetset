import type { Value } from '../../dist/index.js'
import { Textarea } from './textarea.js'

export class ChatPrompt extends Textarea {
  constructor(
    value?: Value<string>,
    { placeholder = 'Send a message…' }: { placeholder?: Value<string> } = {},
  ) {
    super(value, {
      placeholder,
      rows: 3,
    })
    this.attr('aria-label', 'Chat prompt')
  }
}
