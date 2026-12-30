import { Select as NativeSelect, Option } from '../../dist/index.js'
import { ui } from './theme.js'

export class Select extends NativeSelect {
  constructor(name, options, value) {
    super(
      name,
      options.map(([label, optionValue]) => new Option(label, optionValue)),
      value,
    )
    this.style(ui.field.base)
  }
}
