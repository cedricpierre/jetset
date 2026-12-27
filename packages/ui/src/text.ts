import { type Value, Widget } from '../../dom/src/index.js'

export class Text extends Widget<HTMLSpanElement> {
  constructor(text: Value<string | number> = '') {
    super(text, 'span')
  }
}
