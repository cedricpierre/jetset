import { type Content, type Value, Widget } from '@jetset/dom'

export class Link extends Widget<HTMLAnchorElement> {
  constructor(content: Content = '') {
    super(content, 'a')
  }

  href(value: Value<string>): this {
    return this.attr('href', value)
  }
  target(value: Value<string>): this {
    return this.attr('target', value)
  }
  rel(value: Value<string>): this {
    return this.attr('rel', value)
  }
}
