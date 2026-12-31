import { Textarea as NativeTextarea } from '../../dist/index.js'
import { styleField } from './field-style.js'

export class Textarea extends NativeTextarea {
  constructor(value, { placeholder = '', rows = 4, readOnly = false, ...options } = {}) {
    super(value)
    styleField(this, options)
    this.attr('placeholder', placeholder).attr('rows', rows).attr('readonly', readOnly)
    this.class('min-h-28 resize-y')
  }
}
