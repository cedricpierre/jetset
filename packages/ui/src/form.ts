import { type Content, type Value, Widget } from '../../dom/src/index.js'

export class Form extends Widget<HTMLFormElement> {
  constructor(content: Content = []) {
    super(content, 'form')
  }

  action(value: Value<string>): this {
    return this.attr('action', value)
  }
  method(value: Value<'get' | 'post' | 'dialog'>): this {
    return this.attr('method', value)
  }
  autocomplete(value: Value<'on' | 'off'>): this {
    return this.attr('autocomplete', value)
  }
  noValidate(value: Value<boolean> = true): this {
    return this.attr('novalidate', value)
  }
}
