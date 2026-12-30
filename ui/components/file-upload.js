import { Input } from '../../dist/index.js'
import { styleField } from './field-style.js'
import { ui } from './theme.js'

export class FileUpload extends Input {
  constructor(
    name,
    {
      accept = '*/*',
      multiple = false,
      disabled = false,
      size = 'md',
      color = 'primary',
      variant = 'outline',
      required = false,
    } = {},
  ) {
    super(name, undefined, 'file')
    this.attr('accept', accept)
    this.attr('multiple', multiple ? true : null)
    this.attr('required', required ? true : null)
    styleField(this, {
      color,
      size,
      variant,
      disabled,
    })
    this.class(ui.tw.fileUpload)
  }
}
