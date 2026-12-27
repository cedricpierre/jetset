import { type Value, Widget } from '../../dom/src/index.js'

export class Paragraph extends Widget<HTMLParagraphElement> {
  constructor(text: Value<string | number> = '') {
    super(text, 'p')
  }
}
