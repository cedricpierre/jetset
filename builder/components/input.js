import { Input as NativeInput } from '../../dist/index.js'
import { ui } from './theme.js'

export class TextInput extends NativeInput {
  constructor(name, value, { type = 'text', placeholder = '', invalid = false } = {}) {
    super(name, value, type)
    this.placeholder(placeholder)
    this.style({
      ...ui.field.base,
      ...(invalid ? ui.field.invalid : {}),
    })
    this.on('focus', () => this.style(ui.field.focus))
    this.on('blur', () =>
      this.style({
        ...ui.field.base,
        ...(invalid ? ui.field.invalid : {}),
      }),
    )
  }
}
