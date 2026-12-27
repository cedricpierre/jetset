import { type Value, Widget } from '../../dom/src/index.js'

export class Title extends Widget<HTMLHeadingElement> {
  constructor(text: Value<string | number> = '') {
    super(text, 'h1')
  }
}
