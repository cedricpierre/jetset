import { type Value, Widget } from '@jetset/dom'

export class Image extends Widget<HTMLImageElement> {
  constructor(source: Value<string>) {
    super([], 'img')
    this.src(source)
  }

  src(value: Value<string>): this {
    return this.attr('src', value)
  }
  alt(value: Value<string>): this {
    return this.attr('alt', value)
  }
  loading(value: Value<HTMLImageElement['loading']>): this {
    return this.attr('loading', value)
  }
}
