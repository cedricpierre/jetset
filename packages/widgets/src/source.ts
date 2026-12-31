import { type Value, Widget } from '../../dom/src/index.js'

export class Source extends Widget<HTMLSourceElement> {
  constructor(src?: Value<string>) {
    super([], 'source')
    if (src !== undefined) this.attr('src', src)
  }
}
