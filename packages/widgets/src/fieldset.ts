import { type Content, type Value, Widget } from '../../dom/src/index.js'

export class Fieldset extends Widget<HTMLFieldSetElement> {
  constructor(content: Content = []) {
    super(content, 'fieldset')
  }

  disabled(value: Value<boolean> = true): this {
    return this.attr('disabled', value)
  }
}
