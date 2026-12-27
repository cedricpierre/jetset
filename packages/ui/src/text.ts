import { type Content, Widget } from '../../dom/src/index.js'

export class Text extends Widget<HTMLSpanElement> {
  constructor(content: Content = '') {
    super(content, 'span')
  }
}
