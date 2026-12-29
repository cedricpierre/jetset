import { type Content, Widget } from '../../dom/src/index.js'

export class Footer extends Widget<HTMLElementTagNameMap['footer']> {
  constructor(content: Content = []) {
    super(content, 'footer')
  }
}
