import { type Value, Widget } from '../../dom/src/index.js'

export class Source extends Widget<HTMLSourceElement> {
  constructor(src?: Value<string>) {
    super([], 'source')
    if (src !== undefined) this.src(src)
  }

  src(value: Value<string>): this {
    return this.attr('src', value)
  }
  srcset(value: Value<string>): this {
    return this.attr('srcset', value)
  }
  sizes(value: Value<string>): this {
    return this.attr('sizes', value)
  }
  type(value: Value<string>): this {
    return this.attr('type', value)
  }
  media(value: Value<string>): this {
    return this.attr('media', value)
  }
}
