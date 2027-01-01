import { Input, toValue, type Value } from '../../dist/index.js'
import type { FieldStyleOptions } from './input.js'
import { ui } from './theme.js'

export interface FileUploadOptions extends FieldStyleOptions {
  accept?: Value<string>
  multiple?: Value<boolean>
  required?: Value<boolean>
}

export class FileUpload extends Input {
  constructor(
    name: Value<string>,
    { accept = '*/*', multiple = false, required = false, ...options }: FileUploadOptions = {},
  ) {
    super(name, undefined, 'file')
    const {
      color = 'primary',
      variant = 'outline',
      size = 'md',
      invalid = false,
      disabled = false,
      highlight = false,
    } = options
    this.class([
      ui.tw.field.base,
      () => ui.tw.field.variants[toValue(variant)],
      () => ui.tw.field.sizes[toValue(size)],
      () => ui.tw.field.colors[toValue(color)],
      { [ui.tw.field.invalid]: invalid },
      { [ui.tw.field.disabled]: disabled },
      { ['ring-4 ring-primary/15']: highlight },
    ])
      .attr('disabled', disabled)
      .attr('aria-invalid', invalid)
      .data('color', color)
      .data('variant', variant)
      .data('size', size)
    this.attr('accept', accept).attr('multiple', multiple).attr('required', required)
    this.class(ui.tw.fileUpload)
  }
}
