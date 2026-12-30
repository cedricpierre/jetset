import { Input } from '../../dist/index.js'
import { ui } from './theme.js'

export class FileUpload extends Input {
  constructor(name, { accept = '*/*', multiple = false } = {}) {
    super(name, undefined, 'file')
    this.attr('accept', accept)
    if (multiple) this.attr('multiple', '')
    this.style({
      ...ui.field.base,
      height: 'auto',
    })
  }
}
