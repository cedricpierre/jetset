import { type Value, Widget } from '../../dom/src/index.js'

export class Option extends Widget<HTMLOptionElement> {
  constructor(label: Value<string | number> = '', value?: Value<string>) {
    super(label, 'option')
    if (value !== undefined) this.attr('value', value)
  }
}
