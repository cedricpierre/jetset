import { Textarea as NativeTextarea } from '../../dist/index.js'
import { ui } from './theme.js'

export class Textarea extends NativeTextarea {
  constructor(value, { placeholder = '', rows = 4 } = {}) {
    super(value)
    this.placeholder(placeholder).rows(rows)
    this.style({
      ...ui.field.base,
      minHeight: '7rem',
      resize: 'vertical',
    })
  }
}
