import { type Content, Widget } from '../../dom/src/index.js'

export class Paragraph extends Widget<HTMLParagraphElement> {
  constructor(text: Content = '') {
    super(text, 'p')
  }
}
