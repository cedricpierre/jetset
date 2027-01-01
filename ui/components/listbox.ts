import type { Value } from '../../dist/index.js'
import { Select, type SelectOption, type SelectOptions, type SelectValue } from './select.js'

export class Listbox extends Select {
  constructor(
    name: Value<string>,
    options: readonly SelectOption[] = [],
    value?: Value<SelectValue>,
    {
      size = 'md',
      disabled = false,
      multiple = false,
      invalid = false,
      color = 'primary',
    }: Pick<SelectOptions, 'size' | 'disabled' | 'multiple' | 'invalid' | 'color'> = {},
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
