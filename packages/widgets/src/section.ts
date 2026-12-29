import { type Content, Widget } from '../../dom/src/index.js'

export class Section extends Widget<HTMLElementTagNameMap['section']> {
  constructor(content: Content = []) {
    super(content, 'section')
  }
}
