import { type Value, Widget } from '../../dom/src/index.js'

export class Image extends Widget<HTMLImageElement> {
  constructor(source: Value<string>) {
    super([], 'img')
    this.attr('src', source)
  }
}
