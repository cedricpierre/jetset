import { Select as NativeSelect, Option } from '../../dist/index.js'
import { ui } from './theme.js'

export class Listbox extends NativeSelect {
  constructor(name, options, value) {
    super(
      name,
      options.map(([label, optionValue]) => new Option(label, optionValue)),
      value,
    )
    this.attr('size', String(Math.min(options.length, 6))).style(ui.field.base)
  }
}
