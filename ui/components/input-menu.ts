import type { Value } from '../../dist/index.js'
import { Select, type SelectOption, type SelectOptions, type SelectValue } from './select.js'

export class InputMenu extends Select {
  constructor(
    name: Value<string>,
    options?: readonly SelectOption[],
    value?: Value<SelectValue>,
    config?: SelectOptions,
  ) {
    super(name, options, value, config)
    this.attr('aria-label', name)
    this.attr('data-ui', 'input-menu')
  }
}
