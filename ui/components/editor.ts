import type { Value } from '../../dist/index.js'
import { Textarea } from './textarea.js'

export class Editor extends Textarea {
  constructor(
    value?: Value<string>,
    { placeholder = 'Write something…' }: { placeholder?: Value<string> } = {},
  ) {
    super(value, {
      placeholder,
      rows: 12,
    })
    this.attr('aria-label', 'Document editor').attr('spellcheck', 'true')
  }
}
