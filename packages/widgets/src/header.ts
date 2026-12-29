import { type Content, Widget } from '../../dom/src/index.js'

export class Header extends Widget<HTMLElementTagNameMap['header']> {
  constructor(content: Content = []) {
    super(content, 'header')
  }
}
