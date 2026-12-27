import { type Content, Widget } from '../../dom/src/index.js'

export class Navigation extends Widget<HTMLElementTagNameMap['nav']> {
  constructor(content: Content = []) {
    super(content, 'nav')
  }
}
