import { Select } from './select.js'

export class Listbox extends Select {
  constructor(
    name,
    options = [],
    value,
    { size = 'md', disabled = false, multiple = false, invalid = false, color = 'primary' } = {},
  ) {
    super(name, options, value, {
      size,
      disabled,
      multiple,
      invalid,
      color,
    })
    this.attr('size', String(Math.max(2, Math.min(options.length, 8))))
    this.class('h-auto min-h-20 p-1')
  }
}
