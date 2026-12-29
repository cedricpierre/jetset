import { type Content, Widget } from '../../dom/src/index.js'

export class Aside extends Widget<HTMLElementTagNameMap['aside']> {
  constructor(content: Content = []) {
    super(content, 'aside')
  }
}
