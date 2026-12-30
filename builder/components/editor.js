import { Textarea } from './textarea.js'

export class Editor extends Textarea {
  constructor(value, { placeholder = 'Write something…' } = {}) {
    super(value, {
      placeholder,
      rows: 12,
    })
    this.attr('aria-label', 'Document editor').attr('spellcheck', 'true')
  }
}
