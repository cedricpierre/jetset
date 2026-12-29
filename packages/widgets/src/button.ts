import { type Content, type Value, Widget } from '../../dom/src/index'

export class Button extends Widget<HTMLButtonElement> {
  constructor(content: Content = '') {
    super(content, 'button')
    this.type('button')
  }

  type(value: Value<'button' | 'submit' | 'reset'>): this {
    return this.attr('type', value)
  }
  disabled(value: Value<boolean> = true): this {
    return this.attr('disabled', value)
  }
  name(value: Value<string>): this {
    return this.attr('name', value)
  }
  value(value: Value<string>): this {
    return this.attr('value', value)
  }
}
