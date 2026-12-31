import { Input as NativeInput } from '../../dist/index.js'
import { styleField } from './field-style.js'

export class TextInput extends NativeInput {
  constructor(name, value, { type = 'text', placeholder = '', readOnly = false, ...options } = {}) {
    super(name, value, type)
    styleField(this, options)
    this.attr('placeholder', placeholder).attr('readonly', readOnly)
  }
}
