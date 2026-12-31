import { Input } from '../../dist/index.js'
import { styleField } from './field-style.js'
import { ui } from './theme.js'

export class FileUpload extends Input {
  constructor(name, { accept = '*/*', multiple = false, required = false, ...options } = {}) {
    super(name, undefined, 'file')
    styleField(this, options)
    this.attr('accept', accept).attr('multiple', multiple).attr('required', required)
    this.class(ui.tw.fileUpload)
  }
}
