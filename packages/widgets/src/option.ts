import { type Value, Widget } from '../../dom/src/index.js'

export class Option extends Widget<HTMLOptionElement> {
  constructor(label: Value<string | number> = '', value?: Value<string>) {
    super(label, 'option')
    if (value !== undefined) this.value(value)
  }

  value(value: Value<string>): this {
    return this.attr('value', value)
  }

  disabled(value: Value<boolean> = true): this {
    return this.attr('disabled', value)
  }

  selected(value: Value<boolean> = true): this {
    return this.attr('selected', value)
  }
}
